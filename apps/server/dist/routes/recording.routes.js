"use strict";
// src/routes/recording.routes.ts
// Recording REST API routes
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const recording_controller_1 = require("../controllers/recording.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
router.post('/upload', auth_middleware_1.authMiddleware, recording_controller_1.uploadRecording);
router.get('/:meetingId', auth_middleware_1.authMiddleware, recording_controller_1.getRecordings);
router.delete('/:id', auth_middleware_1.authMiddleware, recording_controller_1.deleteRecording);
exports.default = router;
//# sourceMappingURL=recording.routes.js.map