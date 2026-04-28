// src/models/Schedule.model.ts
// Schedule schema — stores scheduled meetings with invitee tracking

import mongoose, { Schema, Document } from 'mongoose';

export interface IScheduleDocument extends Document {
  hostId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  scheduledAt: Date;
  timezone: string;
  invitees: string[];
  meetingId?: string;
  reminderSent: boolean;
  createdAt: Date;
}

const scheduleSchema = new Schema<IScheduleDocument>(
  {
    hostId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    scheduledAt: {
      type: Date,
      required: [true, 'Scheduled date is required'],
    },
    timezone: {
      type: String,
      default: 'UTC',
    },
    invitees: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    meetingId: {
      type: String,
    },
    reminderSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for finding upcoming schedules for a user
scheduleSchema.index({ hostId: 1, scheduledAt: 1 });

export const Schedule = mongoose.model<IScheduleDocument>('Schedule', scheduleSchema);
