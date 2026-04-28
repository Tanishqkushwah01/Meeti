"use strict";
// src/socket/index.ts
// Socket.IO server setup — namespaced under /meeting, registers all event handlers
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSocket = setupSocket;
const socket_io_1 = require("socket.io");
const env_1 = require("../config/env");
const room_handler_1 = require("./handlers/room.handler");
const signal_handler_1 = require("./handlers/signal.handler");
const chat_handler_1 = require("./handlers/chat.handler");
function setupSocket(httpServer) {
    const io = new socket_io_1.Server(httpServer, {
        cors: {
            origin: env_1.env.CLIENT_URL,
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
        (0, room_handler_1.roomHandler)(meetingNamespace, socket);
        (0, signal_handler_1.signalHandler)(socket);
        (0, chat_handler_1.chatHandler)(meetingNamespace, socket);
        socket.on('disconnect', (reason) => {
            console.log(`🔌 Socket disconnected: ${socket.id} (${reason})`);
        });
    });
    console.log('✅ Socket.IO server initialized');
    return io;
}
//# sourceMappingURL=index.js.map