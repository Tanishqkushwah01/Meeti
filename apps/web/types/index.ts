// types/index.ts
// Frontend-specific TypeScript types

export interface User {
  _id: string;
  name: string;
  email: string;
  image?: string;
  provider: 'credentials' | 'google';
}

export interface Participant {
  userId: string;
  userName: string;
  socketId: string;
  peerId: string;
  isHost: boolean;
  isMuted: boolean;
  isVideoOff: boolean;
  stream?: MediaStream;
  connectionQuality?: 'excellent' | 'good' | 'poor' | 'disconnected';
}

export interface ChatMessage {
  _id?: string;
  senderId: string;
  senderName: string;
  message: string;
  type: 'text' | 'system';
  timestamp: string;
}

export interface MeetingData {
  _id: string;
  meetingId: string;
  title?: string;
  hostId: string | { _id: string; name: string; email: string; image?: string };
  isActive: boolean;
  isLocked: boolean;
  settings: {
    allowChat: boolean;
    allowScreenShare: boolean;
    muteOnEntry: boolean;
    maxParticipants: number;
  };
  createdAt: string;
  endedAt?: string;
  duration?: number;
}

export interface ScheduleData {
  _id: string;
  title: string;
  description?: string;
  scheduledAt: string;
  timezone: string;
  invitees: string[];
  meetingId?: string;
  reminderSent: boolean;
  createdAt: string;
}
