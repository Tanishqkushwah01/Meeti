// src/routes/schedule.routes.ts
// Schedule REST API routes

import { Router } from 'express';
import { createSchedule, getSchedules, updateSchedule, deleteSchedule } from '../controllers/schedule.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authMiddleware, createSchedule);
router.get('/', authMiddleware, getSchedules);
router.patch('/:id', authMiddleware, updateSchedule);
router.delete('/:id', authMiddleware, deleteSchedule);

export default router;
