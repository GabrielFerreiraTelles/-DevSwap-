import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../auth/middleware.js';
import { ALL_BADGES } from '../types/badges.js';

const router = Router();

// Helper function to check if badge is unlocked
const checkBadgeUnlocked = (badgeId: string, user: any): boolean => {
  const badge = ALL_BADGES.find(b => b.id === badgeId);
  if (!badge) return false;
  
  const req = badge.requirements;
  
  if (req.xp !== undefined && user.xp < req.xp) return false;
  if (req.projectsCompleted !== undefined && user.projectsCompleted < req.projectsCompleted) return false;
  if (req.rating !== undefined && user.rating < req.rating) return false;
  if (req.warnings !== undefined && (user.warnings || 0) > req.warnings) return false;
  
  return true;
};

// Helper function to get unlocked badges
const getUnlockedBadges = (user: any): string[] => {
  return ALL_BADGES
    .filter(badge => checkBadgeUnlocked(badge.id, user))
    .map(badge => badge.id);
};

// Get current user (Protegido por Firebase Auth)
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const firebaseUid = req.user.uid;

    const user = await prisma.user.findUnique({
      where: { firebaseUid },
      include: {
        postedProjects: true,
        acceptedProjects: true,
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found in database' });
    }

    res.json(user);
  } catch (error) {
    console.error('❌ Error fetching user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Sync/Login (Cria o usuário no MySQL se não existir, baseado no Firebase UID)
router.post('/sync', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { uid, email, name, picture } = req.user;

    let user = await prisma.user.findUnique({
      where: { firebaseUid: uid },
    });

    if (!user) {
      console.log(`🆕 Creating new user for UID: ${uid}`);
      user = await prisma.user.create({
        data: {
          firebaseUid: uid,
          email: email || '',
          name: name || email?.split('@')[0] || 'Novo Usuário',
          avatar: picture || '',
          xp: 0,
          currentBadge: 'iniciante',
          nextBadge: 'promessa',
          xpForNextBadge: 100,
        },
      });
    }

    res.json(user);
  } catch (error) {
    console.error('❌ Error syncing user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Atualizar perfil do usuário logado
router.put('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const firebaseUid = req.user.uid;
    const updates = req.body;
    
    // Campos permitidos para atualização via payload
    const allowedUpdates = {
      name: updates.name,
      avatar: updates.avatar,
      bio: updates.bio,
      location: updates.location,
      website: updates.website,
      github: updates.github,
      linkedin: updates.linkedin,
      skills: updates.skills ? JSON.stringify(updates.skills) : undefined,
      yearsOfExperience: updates.yearsOfExperience,
      education: updates.education,
    };

    // Filtra undefined
    const cleanUpdates = Object.fromEntries(Object.entries(allowedUpdates).filter(([_, v]) => v !== undefined));

    const updatedUser = await prisma.user.update({
      where: { firebaseUid },
      data: cleanUpdates,
    });

    res.json(updatedUser);
  } catch (error) {
    console.error('❌ Error updating user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Deletar conta do usuário logado
router.delete('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const firebaseUid = req.user.uid;
    
    await prisma.user.delete({
      where: { firebaseUid }
    });
    
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Atualizar badges ativas do usuário logado
router.put('/me/badges', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const firebaseUid = req.user.uid;
    const { activeBadges } = req.body;

    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Validar se o usuário possui os requisitos para as badges
    const unlockedBadges = getUnlockedBadges(user);
    const invalidBadges = activeBadges.filter((badge: string) => !unlockedBadges.includes(badge));

    if (invalidBadges.length > 0) {
      return res.status(400).json({ 
        error: 'Cannot activate locked badges', 
        invalidBadges 
      });
    }

    const updatedUser = await prisma.user.update({
      where: { firebaseUid },
      data: {
        activeBadges: JSON.stringify(activeBadges),
      }
    });

    res.json(updatedUser);
  } catch (error) {
    console.error('❌ Error updating badges:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Buscar usuário por ID (Público)
router.get('/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        avatar: true,
        bio: true,
        skills: true,
        location: true,
        currentBadge: true,
        xp: true,
        projectsCompleted: true,
        rating: true,
        activeBadges: true,
        github: true,
        linkedin: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
