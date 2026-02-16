import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import projectsRouter from './routes/projects.js';
import usersRouter from './routes/users.js';
import messagesRouter from './routes/messages.js';
import notificationsRouter from './routes/notifications.js';
import ratingsRouter from './routes/ratings.js';
import badgesRouter from './routes/badges.js';
import socialRouter from './routes/social.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/projects', projectsRouter);
app.use('/api/users', usersRouter);
app.use('/api/messages', messagesRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/ratings', ratingsRouter);
app.use('/api/badges', badgesRouter);
app.use('/api/social', socialRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'DevSwap API is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
