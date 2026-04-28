// src/models/Recording.model.ts
// Recording schema — stores Cloudinary video URLs for meeting recordings

import mongoose, { Schema, Document } from 'mongoose';

export interface IRecordingDocument extends Document {
  meetingId: string;
  uploadedBy: mongoose.Types.ObjectId;
  videoUrl: string;
  thumbnailUrl?: string;
  duration: number;
  size: number;
  createdAt: Date;
}

const recordingSchema = new Schema<IRecordingDocument>(
  {
    meetingId: {
      type: String,
      required: true,
      index: true,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    videoUrl: {
      type: String,
      required: true,
    },
    thumbnailUrl: {
      type: String,
    },
    duration: {
      type: Number,
      default: 0,
    },
    size: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Recording = mongoose.model<IRecordingDocument>('Recording', recordingSchema);
