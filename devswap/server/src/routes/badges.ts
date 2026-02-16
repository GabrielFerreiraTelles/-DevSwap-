import { Router } from 'express';
import { ALL_BADGES } from '../types/badges.js';
import { getRatingsForUser } from './ratings.js';
import { currentUser } from './users.js';

const router = Router();

// GET /api/badges - Get all badges with unlock status for current user
router.get('/', (req, res) => {
  const { averageRating } = getRatingsForUser(currentUser.id);
  
  const user = {
    ...currentUser,
    rating: averageRating || currentUser.rating,
  };
  
  const badgesWithStatus = ALL_BADGES.map(badge => {
    const unlocked = checkBadgeUnlocked(badge.id, user);
    const isActive = (user.activeBadges || []).includes(badge.id);
    
    return {
      ...badge,
      unlocked,
      isActive,
    };
  });
  
  res.json(badgesWithStatus);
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
