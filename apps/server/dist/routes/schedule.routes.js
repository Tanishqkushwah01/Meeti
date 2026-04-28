"use strict";
// src/routes/schedule.routes.ts
// Schedule REST API routes
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const schedule_controller_1 = require("../controllers/schedule.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
router.post('/', auth_middleware_1.authMiddleware, schedule_controller_1.createSchedule);
router.get('/', auth_middleware_1.authMiddleware, schedule_controller_1.getSchedules);
router.patch('/:id', auth_middleware_1.authMiddleware, schedule_controller_1.updateSchedule);
router.delete('/:id', auth_middleware_1.authMiddleware, schedule_controller_1.deleteSchedule);
exports.default = router;
//# sourceMappingURL=schedule.routes.js.map