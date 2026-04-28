// src/socket/index.ts
// Socket.IO server setup — namespaced under /meeting, registers all event handlers

import { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { env } from '../config/env';
import { roomHandler } from './handlers/room.handler';
import { signalHandler } from './handlers/signal.handler';
import { chatHandler } from './handlers/chat.handler';

export function setupSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Use /meeting namespace
  const meetingNamespace = io.of('/meeting');

  meetingNamespace.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Register all handlers
    roomHandler(meetingNamespace, socket);
    signalHandler(socket);
    chatHandler(meetingNamespace, socket);

    socket.on('disconnect', (reason) => {
      console.log(`🔌 Socket disconnected: ${socket.id} (${reason})`);
    });
  });

  console.log('✅ Socket.IO server initialized');
  return io;
}
