import { Router, Response } from 'express';
import { PrismaClient } from '../../generated/prisma/client.js';
import { authenticate, AuthRequest } from '../auth/middleware.js';

const router = Router();
const prisma = new PrismaClient();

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

    // Busca ou cria o usuário baseado no firebaseUid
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
    } else {
      // Opcional: Atualizar dados do usuário se mudarem no Firebase
      user = await prisma.user.update({
        where: { firebaseUid: uid },
        data: {
          email: email || user.email,
          name: name || user.name,
          avatar: picture || user.avatar,
        }
      });
    }

    res.json(user);
  } catch (error) {
    console.error('❌ Error syncing user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Buscar usuário por ID
router.get('/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await prisma.user.findUnique({
      where: { id: userId },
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
