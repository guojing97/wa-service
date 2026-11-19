import express from 'express';
import authMiddleware from '../middlewares/authMiddleware.js';
import { rateLimiter } from '../middlewares/rateLimiter.js';
import sessionRoutes from './sessionRoutes.js';
import messageRoutes from './messageRoutes.js';

const router = express.Router();

// Apply global rate limiter
router.use(rateLimiter);

// Apply API key authentication to all routes
router.use(authMiddleware);

// Mount routes
router.use('/session', sessionRoutes);
router.use('/message', messageRoutes);

export default router;
