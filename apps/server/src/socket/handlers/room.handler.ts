// src/socket/handlers/room.handler.ts
// Handles room join/leave events and room state management

import { Server, Socket } from 'socket.io';
import { Meeting } from '../../models/Meeting.model';

interface RoomUser {
  userId: string;
  userName: string;
  socketId: string;
  peerId: string;
  isHost: boolean;
  isMuted: boolean;
  isVideoOff: boolean;
}

// In-memory room state — maps roomId → array of users
const rooms = new Map<string, RoomUser[]>();

export function getRoomUsers(roomId: string): RoomUser[] {
  return rooms.get(roomId) || [];
}

export function removeUserFromRoom(roomId: string, socketId: string): RoomUser | undefined {
  const users = rooms.get(roomId);
  if (!users) return undefined;

  const index = users.findIndex((u) => u.socketId === socketId);
  if (index === -1) return undefined;

  const [removed] = users.splice(index, 1);
  if (users.length === 0) {
    rooms.delete(roomId);
  }
  return removed;
}

export function roomHandler(io: Server | any, socket: Socket): void {
  // join-room event
  socket.on('join-room', async (data: {
    roomId: string;
    userId: string;
    userName: string;
    peerId: string;
  }) => {
    try {
      const { roomId, userId, userName, peerId } = data;

      // Check if meeting exists
      const meeting = await Meeting.findOne({ meetingId: roomId });
      if (!meeting) {
        socket.emit('error', { code: 'MEETING_NOT_FOUND', message: 'Meeting not found.' });
        return;
      }

      // Check if room is locked
      if (meeting.isLocked) {
        socket.emit('error', { code: 'ROOM_LOCKED', message: 'This meeting is locked.' });
        return;
      }

      // Check max participants
      const currentUsers = getRoomUsers(roomId);
      if (currentUsers.length >= meeting.settings.maxParticipants) {
        socket.emit('error', { code: 'ROOM_FULL', message: 'Meeting is full.' });
        return;
      }

      // Determine if this user is the host
      const isHost = meeting.hostId.toString() === userId;

      const roomUser: RoomUser = {
        userId,
        userName,
        socketId: socket.id,
        peerId,
        isHost,
        isMuted: meeting.settings.muteOnEntry,
        isVideoOff: false,
      };

      // Add user to room
      if (!rooms.has(roomId)) {
        rooms.set(roomId, []);
      }
      rooms.get(roomId)!.push(roomUser);

      // Join Socket.IO room
      socket.join(roomId);

      // Add participant to meeting document
      await Meeting.findOneAndUpdate(
        { meetingId: roomId },
        {
          $push: {
            participants: {
              userId,
              joinedAt: new Date(),
            },
          },
        }
      );

      // Send existing users to the new joiner
      socket.emit('room-users', { users: getRoomUsers(roomId) });

      // Notify others in the room
      socket.to(roomId).emit('user-joined', {
        userId,
        userName,
        socketId: socket.id,
        peerId,
        isHost,
      });

      console.log(`✅ ${userName} joined room ${roomId}`);
    } catch (error) {
      console.error('Join room error:', error);
      socket.emit('error', { code: 'JOIN_ERROR', message: 'Failed to join meeting.' });
    }
  });

  // leave-room event
  socket.on('leave-room', (data: { roomId: string; userId: string }) => {
    const { roomId } = data;
    const removed = removeUserFromRoom(roomId, socket.id);

    if (removed) {
      socket.leave(roomId);
      socket.to(roomId).emit('user-left', {
        userId: removed.userId,
        socketId: socket.id,
      });
      console.log(`👋 ${removed.userName} left room ${roomId}`);
    }
  });

  // Host controls: mute a user
  socket.on('mute-user', (data: { targetSocketId: string; roomId: string }) => {
    const users = getRoomUsers(data.roomId);
    const requester = users.find((u) => u.socketId === socket.id);
    if (!requester?.isHost) {
      socket.emit('error', { code: 'NOT_HOST', message: 'Only the host can mute users.' });
      return;
    }
    io.to(data.targetSocketId).emit('muted-by-host', {});
  });

  // Host controls: kick a user
  socket.on('kick-user', (data: { targetSocketId: string; roomId: string }) => {
    const users = getRoomUsers(data.roomId);
    const requester = users.find((u) => u.socketId === socket.id);
    if (!requester?.isHost) {
      socket.emit('error', { code: 'NOT_HOST', message: 'Only the host can remove users.' });
      return;
    }

    const removed = removeUserFromRoom(data.roomId, data.targetSocketId);
    if (removed) {
      io.to(data.targetSocketId).emit('you-were-kicked', {});
      const targetSocket = io.sockets.sockets.get(data.targetSocketId);
      if (targetSocket) {
        targetSocket.leave(data.roomId);
      }
      socket.to(data.roomId).emit('user-left', {
        userId: removed.userId,
        socketId: data.targetSocketId,
      });
    }
  });

  // Host controls: lock room
  socket.on('lock-room', async (data: { roomId: string }) => {
    const users = getRoomUsers(data.roomId);
    const requester = users.find((u) => u.socketId === socket.id);
    if (!requester?.isHost) {
      socket.emit('error', { code: 'NOT_HOST', message: 'Only the host can lock the meeting.' });
      return;
    }

    await Meeting.findOneAndUpdate({ meetingId: data.roomId }, { isLocked: true });
    io.to(data.roomId).emit('room-locked', {});
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    // Find and remove user from all rooms
    for (const [roomId, users] of rooms.entries()) {
      const removed = removeUserFromRoom(roomId, socket.id);
      if (removed) {
        socket.to(roomId).emit('user-left', {
          userId: removed.userId,
          socketId: socket.id,
        });
        console.log(`❌ ${removed.userName} disconnected from room ${roomId}`);
      }
    }
  });
}
