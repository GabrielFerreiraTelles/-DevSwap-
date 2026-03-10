import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../auth/middleware.js';

const router = Router();

// Export function to get ratings for a user (for use in other routes)
export const getRatingsForUser = async (userId: number) => {
  const ratings = await prisma.rating.findMany({
    where: { ratedUserId: Number(userId) },
    orderBy: { createdAt: 'desc' },
    include: { rater: true, rated: true }
  });
  
  const averageRating = ratings.length > 0
    ? ratings.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) / ratings.length
    : 0;
  
  return {
    ratings: ratings,
    averageRating: Math.round(averageRating * 10) / 10,
  };
};

// GET /api/ratings/user/:userId - Get all ratings for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const result = await getRatingsForUser(userId);
    
    res.json({
      ...result,
      totalRatings: result.ratings.length,
    });
  } catch (error) {
    console.error('❌ Error fetching ratings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/ratings - Create a new rating
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const { projectId, ratedUserId, rating, comment } = req.body;
    
    const rater = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!rater) return res.status(404).json({ error: 'User not found' });
    
    if (!projectId || !ratedUserId || rating === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (rating < 0 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 0 and 5' });
    }

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    
    // Check if user already rated this project for this user
    const existingRating = await prisma.rating.findFirst({
      where: { projectId, raterId: rater.id, ratedUserId }
    });
    
    if (existingRating) {
      return res.status(400).json({ error: 'You have already rated this user for this project' });
    }
    
    const newRating = await prisma.rating.create({
      data: {
        projectId,
        projectTitle: project.title,
        raterId: rater.id,
        raterName: rater.name,
        ratedUserId,
        rating: parseFloat(rating),
        comment: comment || undefined,
      }
    });
    
    // Calculate new average for the rated user and update their profile
    const result = await getRatingsForUser(ratedUserId);
    await prisma.user.update({
      where: { id: ratedUserId },
      data: { rating: result.averageRating }
    });
    
    res.status(201).json({
      rating: newRating,
      newAverageRating: result.averageRating,
    });
  } catch (error) {
    console.error('❌ Error creating rating:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/ratings/project/:projectId - Get ratings for a specific project
router.get('/project/:projectId', async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    const projectRatings = await prisma.rating.findMany({
      where: { projectId }
    });
    res.json(projectRatings);
  } catch (error) {
    console.error('❌ Error fetching project ratings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
