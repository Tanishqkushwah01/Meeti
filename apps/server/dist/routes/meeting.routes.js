"use strict";
// src/routes/meeting.routes.ts
// Meeting REST API routes — CRUD + messages
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const meeting_controller_1 = require("../controllers/meeting.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
router.post('/', auth_middleware_1.authMiddleware, meeting_controller_1.createMeeting);
router.get('/history', auth_middleware_1.authMiddleware, meeting_controller_1.getMeetingHistory);
router.get('/:meetingId', meeting_controller_1.getMeeting);
router.patch('/:meetingId', auth_middleware_1.authMiddleware, meeting_controller_1.updateMeeting);
router.delete('/:meetingId', auth_middleware_1.authMiddleware, meeting_controller_1.deleteMeeting);
router.get('/:meetingId/messages', auth_middleware_1.authMiddleware, meeting_controller_1.getMeetingMessages);
exports.default = router;
//# sourceMappingURL=meeting.routes.js.map