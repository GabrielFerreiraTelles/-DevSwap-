import { Router } from 'express';
import { User } from '../types/index.js';
import { getRatingsForUser } from './ratings.js';
import { ALL_BADGES } from '../types/badges.js';

const router = Router();

// Helper function to check if badge is unlocked
const checkBadgeUnlocked = (badgeId: string, user: User): boolean => {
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
const getUnlockedBadges = (user: User): string[] => {
  return ALL_BADGES
    .filter(badge => checkBadgeUnlocked(badge.id, user))
    .map(badge => badge.id);
};

// Mock user data
const currentUser: User = {
  id: 1,
  name: 'João Silva',
  email: 'joao@example.com',
  xp: 1250,
  currentBadge: 'Promessa',
  nextBadge: 'Sabe o que faz',
  xpForNextBadge: 2000,
  projectsCompleted: 8,
  rating: 4.7,
  avatar: 'JS',
  bio: 'Desenvolvedor Full Stack com experiência em React, Node.js e MongoDB. Apaixonado por criar soluções eficientes e escaláveis.',
  skills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'Express'],
  yearsOfExperience: 5,
  education: 'Superior Completo',
  location: 'São Paulo, Brasil',
  github: 'joaosilva',
  linkedin: 'joaosilva',
  activeBadges: ['iniciante', 'promessa'],
  unlockedBadges: ['iniciante', 'promessa'],
  warnings: 0,
};

// GET /api/users/me - Get current user
router.get('/me', (req, res) => {
  // Calculate average rating from ratings
  const { averageRating } = getRatingsForUser(currentUser.id);
  
  // Update unlocked badges
  const unlockedBadges = getUnlockedBadges({
    ...currentUser,
    rating: averageRating || currentUser.rating,
  });
  
  res.json({
    ...currentUser,
    rating: averageRating || currentUser.rating,
    unlockedBadges,
    // Ensure activeBadges only contains unlocked badges
    activeBadges: (currentUser.activeBadges || []).filter(badgeId => 
      unlockedBadges.includes(badgeId)
    ),
  });
});

// PUT /api/users/me - Update current user
router.put('/me', (req, res) => {
  // Update user data
  const updateData = { ...req.body };
  
  // Handle avatar update (can be base64 string or URL)
  if (updateData.avatar !== undefined) {
    if (updateData.avatar === '' || updateData.avatar === null) {
      // Remove avatar, use initials
      currentUser.avatar = undefined;
    } else {
      // Set avatar (base64 data URL or URL string)
      currentUser.avatar = updateData.avatar;
    }
    delete updateData.avatar; // Remove from updateData to avoid overwriting
  }
  
  // Update other fields
  Object.assign(currentUser, updateData);
  
  // Recalculate unlocked badges
  const { averageRating } = getRatingsForUser(currentUser.id);
  const unlockedBadges = getUnlockedBadges({
    ...currentUser,
    rating: averageRating || currentUser.rating,
  });
  
  // Ensure activeBadges only contains unlocked badges
  if (req.body.activeBadges) {
    currentUser.activeBadges = req.body.activeBadges.filter((badgeId: string) => 
      unlockedBadges.includes(badgeId)
    );
  }
  
  res.json({
    ...currentUser,
    unlockedBadges,
  });
});

// Mock users data
const users = [
  {
    id: 1,
    name: 'João Silva',
    email: 'joao@example.com',
    xp: 1250,
    currentBadge: 'Promessa',
    nextBadge: 'Sabe o que faz',
    xpForNextBadge: 2000,
    projectsCompleted: 8,
    rating: 4.7,
    avatar: 'JS',
    bio: 'Desenvolvedor Full Stack com experiência em React, Node.js e MongoDB. Apaixonado por criar soluções eficientes e escaláveis.',
    skills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'Express'],
  },
  {
    id: 2,
    name: 'Maria Santos',
    email: 'maria@example.com',
    xp: 2500,
    currentBadge: 'Sabe o que faz',
    nextBadge: 'Lobo Solitário',
    xpForNextBadge: 5000,
    projectsCompleted: 15,
    rating: 4.9,
    avatar: 'MS',
    bio: 'Especialista em autenticação e segurança. Já desenvolvi diversos sistemas JWT e OAuth.',
    skills: ['JWT', 'OAuth', 'Node.js', 'React', 'Security'],
  },
  {
    id: 3,
    name: 'Pedro Oliveira',
    email: 'pedro@example.com',
    xp: 1800,
    currentBadge: 'Promessa',
    nextBadge: 'Sabe o que faz',
    xpForNextBadge: 2000,
    projectsCompleted: 12,
    rating: 4.5,
    avatar: 'PO',
    bio: 'Desenvolvedor focado em APIs REST e integrações. Experiência com e-commerce e pagamentos.',
    skills: ['Node.js', 'PostgreSQL', 'Stripe', 'API', 'Express'],
  },
];

// GET /api/users - Get all users (for search)
router.get('/', (req, res) => {
  // In a real app, this would be a search endpoint with pagination
  // For now, return mock users
  res.json(users);
});

// GET /api/users/:id - Get user by ID
router.get('/:id', async (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Calculate average rating from ratings
  const { averageRating } = getRatingsForUser(userId);
  
  // Get social stats
  let friendsCount = 0;
  let followersCount = 0;
  let followingCount = 0;
  
  try {
    const socialModule = await import('./social.js');
    // In a real app, these would be database queries
    // For now, we'll calculate from mock data
    friendsCount = userId === 1 ? 2 : 1; // Mock
    followersCount = userId === 1 ? 5 : 2; // Mock
    followingCount = userId === 1 ? 3 : 1; // Mock
  } catch (error) {
    // If social module not available, use defaults
  }
  
  res.json({
    ...user,
    rating: averageRating || user.rating,
    friendsCount,
    followersCount,
    followingCount,
  });
});

// Export currentUser for use in other routes
export { currentUser };

export default router;
