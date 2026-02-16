import { Router } from 'express';
import { Rating } from '../types/index.js';

const router = Router();

// Mock ratings data
let ratings: Rating[] = [
  {
    id: 1,
    projectId: 1,
    projectTitle: 'Sistema de Autenticação JWT',
    raterId: 1,
    raterName: 'João Silva',
    ratedUserId: 2,
    rating: 5,
    comment: 'Excelente trabalho! Entregou antes do prazo e com qualidade superior.',
    createdAt: new Date('2024-01-20T10:00:00').toISOString(),
  },
  {
    id: 2,
    projectId: 1,
    projectTitle: 'Sistema de Autenticação JWT',
    raterId: 2,
    raterName: 'Maria Santos',
    ratedUserId: 1,
    rating: 5,
    comment: 'Cliente muito claro nas especificações e sempre disponível para tirar dúvidas.',
    createdAt: new Date('2024-01-20T10:30:00').toISOString(),
  },
  {
    id: 3,
    projectId: 4,
    projectTitle: 'Sistema de Pagamentos',
    raterId: 1,
    raterName: 'João Silva',
    ratedUserId: 2,
    rating: 4.5,
    comment: 'Bom trabalho, mas teve alguns pequenos ajustes necessários.',
    createdAt: new Date('2024-01-15T14:00:00').toISOString(),
  },
];

// Export function to get ratings for a user (for use in other routes)
export const getRatingsForUser = (userId: number): { ratings: Rating[]; averageRating: number } => {
  const userRatings = ratings.filter(r => r.ratedUserId === userId);
  const averageRating = userRatings.length > 0
    ? userRatings.reduce((sum, r) => sum + r.rating, 0) / userRatings.length
    : 0;
  
  return {
    ratings: userRatings,
    averageRating: Math.round(averageRating * 10) / 10,
  };
};

// GET /api/ratings/user/:userId - Get all ratings for a user
router.get('/user/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const result = getRatingsForUser(userId);
  
  res.json({
    ...result,
    totalRatings: result.ratings.length,
  });
});

// POST /api/ratings - Create a new rating
router.post('/', (req, res) => {
  const { projectId, projectTitle, raterId, raterName, ratedUserId, rating, comment } = req.body;
  
  if (!projectId || !raterId || !ratedUserId || rating === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  if (rating < 0 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 0 and 5' });
  }
  
  // Check if user already rated this project
  const existingRating = ratings.find(
    r => r.projectId === projectId && r.raterId === raterId
  );
  
  if (existingRating) {
    return res.status(400).json({ error: 'You have already rated this project' });
  }
  
  const newRating: Rating = {
    id: ratings.length + 1,
    projectId,
    projectTitle: projectTitle || 'Projeto',
    raterId,
    raterName: raterName || `User ${raterId}`,
    ratedUserId,
    rating: parseFloat(rating),
    comment: comment || undefined,
    createdAt: new Date().toISOString(),
  };
  
  ratings.push(newRating);
  
  // Calculate new average for the rated user
  const userRatings = ratings.filter(r => r.ratedUserId === ratedUserId);
  const averageRating = userRatings.reduce((sum, r) => sum + r.rating, 0) / userRatings.length;
  
  res.status(201).json({
    rating: newRating,
    newAverageRating: Math.round(averageRating * 10) / 10,
  });
});

// GET /api/ratings/project/:projectId - Get ratings for a specific project
router.get('/project/:projectId', (req, res) => {
  const projectId = parseInt(req.params.projectId);
  const projectRatings = ratings.filter(r => r.projectId === projectId);
  res.json(projectRatings);
});

export default router;
