import mongoose, { Document } from 'mongoose';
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
export declare const Schedule: mongoose.Model<IScheduleDocument, {}, {}, {}, mongoose.Document<unknown, {}, IScheduleDocument, {}, {}> & IScheduleDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Schedule.model.d.ts.map