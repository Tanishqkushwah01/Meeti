"use strict";
// src/routes/analytics.routes.ts
// Analytics REST API routes
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const analytics_controller_1 = require("../controllers/analytics.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
router.get('/meeting/:meetingId', auth_middleware_1.authMiddleware, analytics_controller_1.getMeetingAnalytics);
router.get('/user', auth_middleware_1.authMiddleware, analytics_controller_1.getUserAnalytics);
exports.default = router;
//# sourceMappingURL=analytics.routes.js.map