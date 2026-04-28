// src/models/Meeting.model.ts
// Meeting schema — tracks active and past meetings with settings

import mongoose, { Schema, Document } from 'mongoose';

export interface IMeetingParticipant {
  userId: mongoose.Types.ObjectId;
  joinedAt: Date;
  leftAt?: Date;
}

export interface IMeetingSettings {
  allowChat: boolean;
  allowScreenShare: boolean;
  muteOnEntry: boolean;
  maxParticipants: number;
}

export interface IMeetingDocument extends Document {
  meetingId: string;
  title?: string;
  hostId: mongoose.Types.ObjectId;
  participants: IMeetingParticipant[];
  isLocked: boolean;
  isActive: boolean;
  settings: IMeetingSettings;
  scheduledAt?: Date;
  endedAt?: Date;
  duration?: number;
  createdAt: Date;
}

const meetingSchema = new Schema<IMeetingDocument>(
  {
    meetingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    hostId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    participants: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        joinedAt: { type: Date, default: Date.now },
        leftAt: { type: Date },
      },
    ],
    isLocked: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    settings: {
      allowChat: { type: Boolean, default: true },
      allowScreenShare: { type: Boolean, default: true },
      muteOnEntry: { type: Boolean, default: false },
      maxParticipants: { type: Number, default: 50, min: 2, max: 100 },
    },
    scheduledAt: {
      type: Date,
    },
    endedAt: {
      type: Date,
    },
    duration: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Meeting = mongoose.model<IMeetingDocument>('Meeting', meetingSchema);
