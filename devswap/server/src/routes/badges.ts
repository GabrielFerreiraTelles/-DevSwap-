import { Router } from 'express';
import { ALL_BADGES } from '../types/badges.js';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../auth/middleware.js';

const router = Router();

// GET /api/badges - Get all badges with unlock status for current user
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const activeBadges = user.activeBadges ? JSON.parse(user.activeBadges) : [];
    
    const badgesWithStatus = ALL_BADGES.map(badge => {
      const unlocked = checkBadgeUnlocked(badge.id, user);
      const isActive = activeBadges.includes(badge.id);
      
      return {
        ...badge,
        unlocked,
        isActive,
      };
    });
    
    res.json(badgesWithStatus);
  } catch (error) {
    console.error('❌ Error fetching badges:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Helper function to check if badge is unlocked
function checkBadgeUnlocked(badgeId: string, user: any): boolean {
  const badge = ALL_BADGES.find(b => b.id === badgeId);
  if (!badge) return false;
  
  const req = badge.requirements;
  
  if (req.xp !== undefined && user.xp < req.xp) return false;
  if (req.projectsCompleted !== undefined && user.projectsCompleted < req.projectsCompleted) return false;
  if (req.rating !== undefined && user.rating < req.rating) return false;
  if (req.warnings !== undefined && (user.warnings || 0) > req.warnings) return false;
  
  return true;
}

export default router;
