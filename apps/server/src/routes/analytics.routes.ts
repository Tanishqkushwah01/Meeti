// src/routes/analytics.routes.ts
// Analytics REST API routes

import { Router } from 'express';
import { getMeetingAnalytics, getUserAnalytics } from '../controllers/analytics.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get('/meeting/:meetingId', authMiddleware, getMeetingAnalytics);
router.get('/user', authMiddleware, getUserAnalytics);

export default router;
