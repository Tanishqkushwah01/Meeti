// packages/shared/types.ts
// Shared TypeScript types used by both frontend and backend

// ─── User Types ───────────────────────────────────────────────
export interface IUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  provider: 'credentials' | 'google';
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IUserPublic {
  _id: string;
  name: string;
  email: string;
  image?: string;
}

// ─── Meeting Types ────────────────────────────────────────────
export interface IMeetingSettings {
  allowChat: boolean;
  allowScreenShare: boolean;
  muteOnEntry: boolean;
  maxParticipants: number;
}

export interface IParticipant {
  userId: string;
  joinedAt: string;
  leftAt?: string;
}

export interface IMeeting {
  _id: string;
  meetingId: string;
  title?: string;
  hostId: string;
  participants: IParticipant[];
  isLocked: boolean;
  isActive: boolean;
  settings: IMeetingSettings;
  scheduledAt?: string;
  endedAt?: string;
  duration?: number;
  createdAt: string;
}

// ─── Message Types ────────────────────────────────────────────
export interface IMessage {
  _id: string;
  meetingId: string;
  senderId: string;
  senderName: string;
  message: string;
  type: 'text' | 'system';
  timestamp: string;
}

// ─── Recording Types ──────────────────────────────────────────
export interface IRecording {
  _id: string;
  meetingId: string;
  uploadedBy: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration: number;
  size: number;
  createdAt: string;
}

// ─── Schedule Types ───────────────────────────────────────────
export interface ISchedule {
  _id: string;
  hostId: string;
  title: string;
  description?: string;
  scheduledAt: string;
  timezone: string;
  invitees: string[];
  meetingId?: string;
  reminderSent: boolean;
  createdAt: string;
}

// ─── Socket.IO Event Types ───────────────────────────────────
export interface JoinRoomPayload {
  roomId: string;
  userId: string;
  userName: string;
  peerId: string;
}

export interface LeaveRoomPayload {
  roomId: string;
  userId: string;
}

export interface SignalOfferPayload {
  to: string;
  offer: RTCSessionDescriptionInit;
}

export interface SignalAnswerPayload {
  to: string;
  answer: RTCSessionDescriptionInit;
}

export interface IceCandidatePayload {
  to: string;
  candidate: RTCIceCandidateInit;
}

export interface SendMessagePayload {
  roomId: string;
  message: string;
  senderName: string;
  timestamp: string;
}

export interface RoomUser {
  userId: string;
  userName: string;
  socketId: string;
  peerId: string;
  isHost: boolean;
  isMuted: boolean;
  isVideoOff: boolean;
}

// ─── API Response Types ───────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ─── Analytics Types ──────────────────────────────────────────
export interface IMeetingAnalytics {
  meetingId: string;
  duration: number;
  peakParticipants: number;
  totalMessages: number;
  recordings: number;
}

export interface IUserAnalytics {
  totalMeetings: number;
  totalDuration: number;
  totalRecordings: number;
  meetingsHosted: number;
  meetingsJoined: number;
}
