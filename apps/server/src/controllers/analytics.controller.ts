// src/controllers/analytics.controller.ts
// Provides per-meeting and per-user analytics

import { Response } from 'express';
import { Meeting } from '../models/Meeting.model';
import { Message } from '../models/Message.model';
import { Recording } from '../models/Recording.model';
import { AuthRequest } from '../middleware/auth.middleware';

// GET /api/v1/analytics/meeting/:meetingId
export async function getMeetingAnalytics(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findOne({ meetingId });
    if (!meeting) {
      res.status(404).json({ success: false, error: 'Meeting not found.' });
      return;
    }

    const [messageCount, recordingCount] = await Promise.all([
      Message.countDocuments({ meetingId }),
      Recording.countDocuments({ meetingId }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        meetingId,
        title: meeting.title,
        duration: meeting.duration || 0,
        peakParticipants: meeting.participants.length,
        totalMessages: messageCount,
        recordings: recordingCount,
        createdAt: meeting.createdAt,
        endedAt: meeting.endedAt,
      },
    });
  } catch (error) {
    console.error('Meeting analytics error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch analytics.' });
  }
}

// GET /api/v1/analytics/user
export async function getUserAnalytics(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.userId;

    const [hosted, joined, recordings] = await Promise.all([
      Meeting.find({ hostId: userId }),
      Meeting.find({ 'participants.userId': userId }),
      Recording.countDocuments({ uploadedBy: userId }),
    ]);

    const allMeetings = [...hosted, ...joined];
    const uniqueMeetings = [...new Map(allMeetings.map((m) => [m.meetingId, m])).values()];

    const totalDuration = uniqueMeetings.reduce((acc, m) => acc + (m.duration || 0), 0);

    res.status(200).json({
      success: true,
      data: {
        totalMeetings: uniqueMeetings.length,
        totalDuration,
        totalRecordings: recordings,
        meetingsHosted: hosted.length,
        meetingsJoined: joined.length,
      },
    });
  } catch (error) {
    console.error('User analytics error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch analytics.' });
  }
}
