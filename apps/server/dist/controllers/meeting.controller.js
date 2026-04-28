"use strict";
// src/controllers/meeting.controller.ts
// Handles meeting CRUD operations — create, get, update, delete, history
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMeeting = createMeeting;
exports.getMeeting = getMeeting;
exports.updateMeeting = updateMeeting;
exports.deleteMeeting = deleteMeeting;
exports.getMeetingHistory = getMeetingHistory;
exports.getMeetingMessages = getMeetingMessages;
const nanoid_1 = require("nanoid");
const Meeting_model_1 = require("../models/Meeting.model");
const Message_model_1 = require("../models/Message.model");
// POST /api/v1/meetings — create a new meeting
async function createMeeting(req, res) {
    try {
        const meetingId = (0, nanoid_1.nanoid)(9);
        const { title, settings } = req.body;
        const meeting = await Meeting_model_1.Meeting.create({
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
    }
    catch (error) {
        console.error('Create meeting error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create meeting.',
        });
    }
}
// GET /api/v1/meetings/:meetingId — get meeting metadata
async function getMeeting(req, res) {
    try {
        const { meetingId } = req.params;
        const meeting = await Meeting_model_1.Meeting.findOne({ meetingId })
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
    }
    catch (error) {
        console.error('Get meeting error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch meeting.',
        });
    }
}
// PATCH /api/v1/meetings/:meetingId — update meeting settings (host only)
async function updateMeeting(req, res) {
    try {
        const { meetingId } = req.params;
        const meeting = await Meeting_model_1.Meeting.findOne({ meetingId });
        if (!meeting) {
            res.status(404).json({ success: false, error: 'Meeting not found.' });
            return;
        }
        if (meeting.hostId.toString() !== req.userId) {
            res.status(403).json({ success: false, error: 'Only the host can update meeting settings.' });
            return;
        }
        const { title, settings, isLocked } = req.body;
        if (title !== undefined)
            meeting.title = title;
        if (isLocked !== undefined)
            meeting.isLocked = isLocked;
        if (settings) {
            Object.assign(meeting.settings, settings);
        }
        await meeting.save();
        res.status(200).json({
            success: true,
            data: meeting,
        });
    }
    catch (error) {
        console.error('Update meeting error:', error);
        res.status(500).json({ success: false, error: 'Failed to update meeting.' });
    }
}
// DELETE /api/v1/meetings/:meetingId — end/delete meeting (host only)
async function deleteMeeting(req, res) {
    try {
        const { meetingId } = req.params;
        const meeting = await Meeting_model_1.Meeting.findOne({ meetingId });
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
    }
    catch (error) {
        console.error('Delete meeting error:', error);
        res.status(500).json({ success: false, error: 'Failed to end meeting.' });
    }
}
// GET /api/v1/meetings/history — user's past meetings
async function getMeetingHistory(req, res) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const filter = {
            $or: [
                { hostId: req.userId },
                { 'participants.userId': req.userId },
            ],
        };
        const [meetings, total] = await Promise.all([
            Meeting_model_1.Meeting.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('hostId', 'name email image'),
            Meeting_model_1.Meeting.countDocuments(filter),
        ]);
        res.status(200).json({
            success: true,
            data: meetings,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        });
    }
    catch (error) {
        console.error('Meeting history error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch meeting history.' });
    }
}
// GET /api/v1/meetings/:meetingId/messages — paginated chat history
async function getMeetingMessages(req, res) {
    try {
        const { meetingId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        const [messages, total] = await Promise.all([
            Message_model_1.Message.find({ meetingId })
                .sort({ timestamp: -1 })
                .skip(skip)
                .limit(limit),
            Message_model_1.Message.countDocuments({ meetingId }),
        ]);
        res.status(200).json({
            success: true,
            data: messages.reverse(), // Return in chronological order
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        });
    }
    catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch messages.' });
    }
}
//# sourceMappingURL=meeting.controller.js.map