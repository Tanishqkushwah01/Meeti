import mongoose, { Document } from 'mongoose';
export interface IRecordingDocument extends Document {
    meetingId: string;
    uploadedBy: mongoose.Types.ObjectId;
    videoUrl: string;
    thumbnailUrl?: string;
    duration: number;
    size: number;
    createdAt: Date;
}
export declare const Recording: mongoose.Model<IRecordingDocument, {}, {}, {}, mongoose.Document<unknown, {}, IRecordingDocument, {}, {}> & IRecordingDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Recording.model.d.ts.map