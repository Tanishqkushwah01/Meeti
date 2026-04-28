import mongoose, { Document } from 'mongoose';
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
export declare const Meeting: mongoose.Model<IMeetingDocument, {}, {}, {}, mongoose.Document<unknown, {}, IMeetingDocument, {}, {}> & IMeetingDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Meeting.model.d.ts.map