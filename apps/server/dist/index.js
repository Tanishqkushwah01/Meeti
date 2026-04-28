"use strict";
// src/index.ts
// Express application entry point — sets up middleware, routes, Socket.IO, and MongoDB connection
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const env_1 = require("./config/env");
const db_1 = require("./config/db");
const socket_1 = require("./socket");
// Route imports
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const meeting_routes_1 = __importDefault(require("./routes/meeting.routes"));
const recording_routes_1 = __importDefault(require("./routes/recording.routes"));
const schedule_routes_1 = __importDefault(require("./routes/schedule.routes"));
const analytics_routes_1 = __importDefault(require("./routes/analytics.routes"));
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
// ─── Middleware ────────────────────────────────────────────────
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: env_1.env.CLIENT_URL,
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, cookie_parser_1.default)());
// Rate limiting on auth routes
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000, // 1 minute
    max: 10,
    message: { success: false, error: 'Too many requests. Please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
// ─── Routes ───────────────────────────────────────────────────
app.use('/api/v1/auth', authLimiter, auth_routes_1.default);
app.use('/api/v1/meetings', meeting_routes_1.default);
app.use('/api/v1/recordings', recording_routes_1.default);
app.use('/api/v1/schedules', schedule_routes_1.default);
app.use('/api/v1/analytics', analytics_routes_1.default);
// Health check
app.get('/health', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'MeetNow server is running',
        timestamp: new Date().toISOString(),
        environment: env_1.env.NODE_ENV,
    });
});
// 404 handler
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found.',
    });
});
// Global error handler
app.use((err, _req, res, _next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        error: env_1.env.NODE_ENV === 'production' ? 'Internal server error.' : err.message,
    });
});
// ─── Socket.IO ────────────────────────────────────────────────
(0, socket_1.setupSocket)(server);
// ─── Start Server ─────────────────────────────────────────────
async function start() {
    await (0, db_1.connectDB)();
    server.listen(env_1.env.PORT, () => {
        console.log(`
╔══════════════════════════════════════════╗
║   🚀 MeetNow Server                     ║
║   Port: ${env_1.env.PORT}                            ║
║   Environment: ${env_1.env.NODE_ENV.padEnd(24)}║
║   Client: ${env_1.env.CLIENT_URL.padEnd(29)}║
╚══════════════════════════════════════════╝`);
    });
}
start().catch(console.error);
exports.default = app;
//# sourceMappingURL=index.js.map