"use strict";
// src/controllers/schedule.controller.ts
// Handles scheduled meeting CRUD operations
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSchedule = createSchedule;
exports.getSchedules = getSchedules;
exports.updateSchedule = updateSchedule;
exports.deleteSchedule = deleteSchedule;
const Schedule_model_1 = require("../models/Schedule.model");
// POST /api/v1/schedules
async function createSchedule(req, res) {
    try {
        const { title, description, scheduledAt, timezone, invitees } = req.body;
        const schedule = await Schedule_model_1.Schedule.create({
            hostId: req.userId,
            title,
            description,
            scheduledAt: new Date(scheduledAt),
            timezone: timezone || 'UTC',
            invitees: invitees || [],
        });
        res.status(201).json({
            success: true,
            data: schedule,
        });
    }
    catch (error) {
        console.error('Create schedule error:', error);
        res.status(500).json({ success: false, error: 'Failed to create schedule.' });
    }
}
// GET /api/v1/schedules
async function getSchedules(req, res) {
    try {
        const schedules = await Schedule_model_1.Schedule.find({
            hostId: req.userId,
            scheduledAt: { $gte: new Date() },
        }).sort({ scheduledAt: 1 });
        res.status(200).json({
            success: true,
            data: schedules,
        });
    }
    catch (error) {
        console.error('Get schedules error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch schedules.' });
    }
}
// PATCH /api/v1/schedules/:id
async function updateSchedule(req, res) {
    try {
        const { id } = req.params;
        const schedule = await Schedule_model_1.Schedule.findById(id);
        if (!schedule) {
            res.status(404).json({ success: false, error: 'Schedule not found.' });
            return;
        }
        if (schedule.hostId.toString() !== req.userId) {
            res.status(403).json({ success: false, error: 'Only the host can update this schedule.' });
            return;
        }
        const { title, description, scheduledAt, timezone, invitees } = req.body;
        if (title !== undefined)
            schedule.title = title;
        if (description !== undefined)
            schedule.description = description;
        if (scheduledAt !== undefined)
            schedule.scheduledAt = new Date(scheduledAt);
        if (timezone !== undefined)
            schedule.timezone = timezone;
        if (invitees !== undefined)
            schedule.invitees = invitees;
        await schedule.save();
        res.status(200).json({
            success: true,
            data: schedule,
        });
    }
    catch (error) {
        console.error('Update schedule error:', error);
        res.status(500).json({ success: false, error: 'Failed to update schedule.' });
    }
}
// DELETE /api/v1/schedules/:id
async function deleteSchedule(req, res) {
    try {
        const { id } = req.params;
        const schedule = await Schedule_model_1.Schedule.findById(id);
        if (!schedule) {
            res.status(404).json({ success: false, error: 'Schedule not found.' });
            return;
        }
        if (schedule.hostId.toString() !== req.userId) {
            res.status(403).json({ success: false, error: 'Only the host can cancel this schedule.' });
            return;
        }
        await Schedule_model_1.Schedule.findByIdAndDelete(id);
        res.status(200).json({
            success: true,
            message: 'Schedule cancelled successfully.',
        });
    }
    catch (error) {
        console.error('Delete schedule error:', error);
        res.status(500).json({ success: false, error: 'Failed to cancel schedule.' });
    }
}
//# sourceMappingURL=schedule.controller.js.map