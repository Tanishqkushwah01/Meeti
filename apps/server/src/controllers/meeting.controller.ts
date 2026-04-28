// src/controllers/meeting.controller.ts
// Handles meeting CRUD operations — create, get, update, delete, history

import { Response } from 'express';
import { nanoid } from 'nanoid';
import { Meeting } from '../models/Meeting.model';
import { Message } from '../models/Message.model';
import { AuthRequest } from '../middleware/auth.middleware';

// POST /api/v1/meetings — create a new meeting
export async function createMeeting(req: AuthRequest, res: Response): Promise<void> {
  try {
    const meetingId = nanoid(9);
    const { title, settings } = req.body;

    const meeting = await Meeting.create({
      meetingId,
      title: title || `Meeting ${meetingId}`,
      hostId: req.userId,
      participants: [],
      settings: {
        allowChat: settings?.allowChat ?? true,
        allowScreenShare: settings?.allowScreenShare ?? true,
        muteOnEntry: settings?.muteOnEntry ?? false,
        maxParticipants: settings?.maxParticipants ?? 50,
      },
    });

    res.status(201).json({
      success: true,
      data: meeting,
    });
  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create meeting.',
    });
  }
}

// GET /api/v1/meetings/:meetingId — get meeting metadata
export async function getMeeting(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findOne({ meetingId })
      .populate('hostId', 'name email image')
      .populate('participants.userId', 'name email image');

    if (!meeting) {
      res.status(404).json({
        success: false,
        error: 'Meeting not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: meeting,
    });
  } catch (error) {
    console.error('Get meeting error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch meeting.',
    });
  }
}

// PATCH /api/v1/meetings/:meetingId — update meeting settings (host only)
export async function updateMeeting(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findOne({ meetingId });
    if (!meeting) {
      res.status(404).json({ success: false, error: 'Meeting not found.' });
      return;
    }

    if (meeting.hostId.toString() !== req.userId) {
      res.status(403).json({ success: false, error: 'Only the host can update meeting settings.' });
      return;
    }

    const { title, settings, isLocked } = req.body;

    if (title !== undefined) meeting.title = title;
    if (isLocked !== undefined) meeting.isLocked = isLocked;
    if (settings) {
      Object.assign(meeting.settings, settings);
    }

    await meeting.save();

    res.status(200).json({
      success: true,
      data: meeting,
    });
  } catch (error) {
    console.error('Update meeting error:', error);
    res.status(500).json({ success: false, error: 'Failed to update meeting.' });
  }
}

// DELETE /api/v1/meetings/:meetingId — end/delete meeting (host only)
export async function deleteMeeting(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findOne({ meetingId });
    if (!meeting) {
      res.status(404).json({ success: false, error: 'Meeting not found.' });
      return;
    }

    if (meeting.hostId.toString() !== req.userId) {
      res.status(403).json({ success: false, error: 'Only the host can end the meeting.' });
      return;
    }

    meeting.isActive = false;
    meeting.endedAt = new Date();
    if (meeting.createdAt) {
      meeting.duration = Math.floor((Date.now() - meeting.createdAt.getTime()) / 1000);
    }
    await meeting.save();

    res.status(200).json({
      success: true,
      message: 'Meeting ended successfully.',
    });
  } catch (error) {
    console.error('Delete meeting error:', error);
    res.status(500).json({ success: false, error: 'Failed to end meeting.' });
  }
}

// GET /api/v1/meetings/history — user's past meetings
export async function getMeetingHistory(req: AuthRequest, res: Response): Promise<void> {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const filter = {
      $or: [
        { hostId: req.userId },
        { 'participants.userId': req.userId },
      ],
    };

    const [meetings, total] = await Promise.all([
      Meeting.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('hostId', 'name email image'),
      Meeting.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: meetings,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Meeting history error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch meeting history.' });
  }
}

// GET /api/v1/meetings/:meetingId/messages — paginated chat history
export async function getMeetingMessages(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { meetingId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      Message.find({ meetingId })
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit),
      Message.countDocuments({ meetingId }),
    ]);

    res.status(200).json({
      success: true,
      data: messages.reverse(), // Return in chronological order
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch messages.' });
  }
}
