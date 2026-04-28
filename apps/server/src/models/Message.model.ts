// src/models/Message.model.ts
// Chat message schema — persists in-meeting chat messages

import mongoose, { Schema, Document } from 'mongoose';

export interface IMessageDocument extends Document {
  meetingId: string;
  senderId: mongoose.Types.ObjectId;
  senderName: string;
  message: string;
  type: 'text' | 'system';
  timestamp: Date;
}

const messageSchema = new Schema<IMessageDocument>({
  meetingId: {
    type: String,
    required: true,
    index: true,
  },
  senderId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  senderName: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
    maxlength: 1000,
  },
  type: {
    type: String,
    enum: ['text', 'system'],
    default: 'text',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Compound index for efficient message retrieval per meeting
messageSchema.index({ meetingId: 1, timestamp: -1 });

export const Message = mongoose.model<IMessageDocument>('Message', messageSchema);
