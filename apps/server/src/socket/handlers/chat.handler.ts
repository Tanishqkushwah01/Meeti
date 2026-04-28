// src/socket/handlers/chat.handler.ts
// Real-time chat — receives messages, persists to MongoDB, broadcasts to room

import { Server, Socket } from 'socket.io';
import { Message } from '../../models/Message.model';

export function chatHandler(io: Server | any, socket: Socket): void {
  socket.on('send-message', async (data: {
    roomId: string;
    message: string;
    senderId: string;
    senderName: string;
    timestamp: string;
  }) => {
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
      const savedMessage = await Message.create({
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
    } catch (error) {
      console.error('Chat message error:', error);
      socket.emit('error', {
        code: 'MESSAGE_ERROR',
        message: 'Failed to send message.',
      });
    }
  });
}
