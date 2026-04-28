// src/routes/meeting.routes.ts
// Meeting REST API routes — CRUD + messages

import { Router } from 'express';
import {
  createMeeting,
  getMeeting,
  updateMeeting,
  deleteMeeting,
  getMeetingHistory,
  getMeetingMessages,
} from '../controllers/meeting.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authMiddleware, createMeeting);
router.get('/history', authMiddleware, getMeetingHistory);
router.get('/:meetingId', getMeeting);
router.patch('/:meetingId', authMiddleware, updateMeeting);
router.delete('/:meetingId', authMiddleware, deleteMeeting);
router.get('/:meetingId/messages', authMiddleware, getMeetingMessages);

export default router;
