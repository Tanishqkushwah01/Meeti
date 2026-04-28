// src/routes/recording.routes.ts
// Recording REST API routes

import { Router } from 'express';
import { uploadRecording, getRecordings, deleteRecording } from '../controllers/recording.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/upload', authMiddleware, uploadRecording);
router.get('/:meetingId', authMiddleware, getRecordings);
router.delete('/:id', authMiddleware, deleteRecording);

export default router;
