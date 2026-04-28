"use strict";
// src/socket/handlers/chat.handler.ts
// Real-time chat — receives messages, persists to MongoDB, broadcasts to room
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatHandler = chatHandler;
const Message_model_1 = require("../../models/Message.model");
function chatHandler(io, socket) {
    socket.on('send-message', async (data) => {
        try {
            const { roomId, message, senderId, senderName, timestamp } = data;
            // Validate message length
            if (!message || message.length > 1000) {
                socket.emit('error', {
                    code: 'INVALID_MESSAGE',
                    message: 'Message must be between 1 and 1000 characters.',
                });
                return;
            }
            // Persist message to MongoDB
            const savedMessage = await Message_model_1.Message.create({
                meetingId: roomId,
                senderId,
                senderName,
                message,
                type: 'text',
                timestamp: new Date(timestamp),
            });
            // Broadcast to all users in the room (including sender)
            io.to(roomId).emit('new-message', {
                _id: savedMessage._id,
                senderId,
                senderName,
                message,
                type: 'text',
                timestamp: savedMessage.timestamp,
            });
        }
        catch (error) {
            console.error('Chat message error:', error);
            socket.emit('error', {
                code: 'MESSAGE_ERROR',
                message: 'Failed to send message.',
            });
        }
    });
}
//# sourceMappingURL=chat.handler.js.map