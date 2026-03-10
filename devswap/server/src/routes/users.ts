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

// In-memory storage (temporary until database implementation)
let users: User[] = [];
let currentUser: User | null = null;

// Get current user
router.get('/me', (req, res) => {
  if (!currentUser) {
    return res.status(401).json({ error: 'User not authenticated' });
  }
  res.json(currentUser);
});

// Get user by ID
router.get('/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json(user);
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  // TODO: Implement proper password hashing
  if (user.password !== password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  currentUser = user;
  res.json(user);
});

// Register
router.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  
  // Check if user already exists
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'User already exists' });
  }
  
  const newUser: User = {
    id: users.length + 1,
    name,
    email,
    password, // TODO: Implement proper password hashing
    xp: 0,
    currentBadge: 'iniciante',
    nextBadge: 'promessa',
    xpForNextBadge: 100,
    projectsCompleted: 0,
    rating: 0,
    avatar: name.substring(0, 2).toUpperCase(),
    bio: '',
    skills: [],
    yearsOfExperience: 0,
    education: '',
    location: '',
    github: '',
    linkedin: '',
    activeBadges: [],
    unlockedBadges: ['iniciante'], // Always unlock iniciante badge
    warnings: 0,
    createdAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  currentUser = newUser;
  
  res.status(201).json(newUser);
});

// Update user
router.put('/me', (req, res) => {
  if (!currentUser) {
    return res.status(401).json({ error: 'User not authenticated' });
  }
  
  const updates = req.body;
  currentUser = { ...currentUser, ...updates };
  
  // Update in users array
  const index = users.findIndex(u => u.id === currentUser!.id);
  if (index !== -1) {
    users[index] = currentUser!;
  }
  
  res.json(currentUser);
});

// Delete account
router.delete('/me', (req, res) => {
  if (!currentUser) {
    return res.status(401).json({ error: 'User not authenticated' });
  }
  
  users = users.filter(u => u.id !== currentUser.id);
  currentUser = null;
  
  res.json({ message: 'Account deleted successfully' });
});

// Update user badges
router.put('/me/badges', (req, res) => {
  if (!currentUser) {
    return res.status(401).json({ error: 'User not authenticated' });
  }
  
  const { activeBadges } = req.body;
  
  // Validate that all badges are unlocked
  const unlockedBadges = getUnlockedBadges(currentUser);
  const invalidBadges = activeBadges.filter((badge: string) => !unlockedBadges.includes(badge));
  
  if (invalidBadges.length > 0) {
    return res.status(400).json({ 
      error: 'Cannot activate locked badges', 
      invalidBadges 
    });
  }
  
  currentUser.activeBadges = activeBadges;
  
  // Update in users array
  const index = users.findIndex(u => u.id === currentUser!.id);
  if (index !== -1) {
    users[index] = currentUser!;
  }
  
  res.json(currentUser);
});

export default router;
