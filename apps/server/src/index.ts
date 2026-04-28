// src/index.ts
// Express application entry point — sets up middleware, routes, Socket.IO, and MongoDB connection

import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { connectDB } from './config/db';
import { setupSocket } from './socket';

// Route imports
import authRoutes from './routes/auth.routes';
import meetingRoutes from './routes/meeting.routes';
import recordingRoutes from './routes/recording.routes';
import scheduleRoutes from './routes/schedule.routes';
import analyticsRoutes from './routes/analytics.routes';

const app = express();
const server = http.createServer(app);

// ─── Middleware ────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Rate limiting on auth routes
const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { success: false, error: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── Routes ───────────────────────────────────────────────────
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/meetings', meetingRoutes);
app.use('/api/v1/recordings', recordingRoutes);
app.use('/api/v1/schedules', scheduleRoutes);
app.use('/api/v1/analytics', analyticsRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'MeetNow server is running',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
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
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: env.NODE_ENV === 'production' ? 'Internal server error.' : err.message,
  });
});

// ─── Socket.IO ────────────────────────────────────────────────
setupSocket(server);

// ─── Start Server ─────────────────────────────────────────────
async function start(): Promise<void> {
  await connectDB();
  
  server.listen(env.PORT, () => {
    console.log(`
╔══════════════════════════════════════════╗
║   🚀 MeetNow Server                     ║
║   Port: ${env.PORT}                            ║
║   Environment: ${env.NODE_ENV.padEnd(24)}║
║   Client: ${env.CLIENT_URL.padEnd(29)}║
╚══════════════════════════════════════════╝`);
  });
}

start().catch(console.error);

export default app;
