"use strict";
// src/controllers/analytics.controller.ts
// Provides per-meeting and per-user analytics
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMeetingAnalytics = getMeetingAnalytics;
exports.getUserAnalytics = getUserAnalytics;
const Meeting_model_1 = require("../models/Meeting.model");
const Message_model_1 = require("../models/Message.model");
const Recording_model_1 = require("../models/Recording.model");
// GET /api/v1/analytics/meeting/:meetingId
async function getMeetingAnalytics(req, res) {
    try {
        const { meetingId } = req.params;
        const meeting = await Meeting_model_1.Meeting.findOne({ meetingId });
        if (!meeting) {
            res.status(404).json({ success: false, error: 'Meeting not found.' });
            return;
        }
        const [messageCount, recordingCount] = await Promise.all([
            Message_model_1.Message.countDocuments({ meetingId }),
            Recording_model_1.Recording.countDocuments({ meetingId }),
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
    }
    catch (error) {
        console.error('Meeting analytics error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch analytics.' });
    }
}
// GET /api/v1/analytics/user
async function getUserAnalytics(req, res) {
    try {
        const userId = req.userId;
        const [hosted, joined, recordings] = await Promise.all([
            Meeting_model_1.Meeting.find({ hostId: userId }),
            Meeting_model_1.Meeting.find({ 'participants.userId': userId }),
            Recording_model_1.Recording.countDocuments({ uploadedBy: userId }),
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
    }
    catch (error) {
        console.error('User analytics error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch analytics.' });
    }
}
//# sourceMappingURL=analytics.controller.js.map