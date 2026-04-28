// src/controllers/recording.controller.ts
// Handles recording upload to Cloudinary, retrieval, and deletion

import { Response } from 'express';
import { Recording } from '../models/Recording.model';
import { AuthRequest } from '../middleware/auth.middleware';

// POST /api/v1/recordings/upload
export async function uploadRecording(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { meetingId, videoUrl, thumbnailUrl, duration, size } = req.body;

    const recording = await Recording.create({
      meetingId,
      uploadedBy: req.userId,
      videoUrl,
      thumbnailUrl,
      duration: duration || 0,
      size: size || 0,
    });

    res.status(201).json({
      success: true,
      data: recording,
    });
  } catch (error) {
    console.error('Upload recording error:', error);
    res.status(500).json({ success: false, error: 'Failed to save recording.' });
  }
}

// GET /api/v1/recordings/:meetingId
export async function getRecordings(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { meetingId } = req.params;

    const recordings = await Recording.find({ meetingId })
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'name email');

    res.status(200).json({
      success: true,
      data: recordings,
    });
  } catch (error) {
    console.error('Get recordings error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch recordings.' });
  }
}

// DELETE /api/v1/recordings/:id
export async function deleteRecording(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const recording = await Recording.findById(id);
    if (!recording) {
      res.status(404).json({ success: false, error: 'Recording not found.' });
      return;
    }

    if (recording.uploadedBy.toString() !== req.userId) {
      res.status(403).json({ success: false, error: 'Only the uploader can delete this recording.' });
      return;
    }

    await Recording.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Recording deleted successfully.',
    });
  } catch (error) {
    console.error('Delete recording error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete recording.' });
  }
}
