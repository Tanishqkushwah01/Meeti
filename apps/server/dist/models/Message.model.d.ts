import mongoose, { Document } from 'mongoose';
export interface IMessageDocument extends Document {
    meetingId: string;
    senderId: mongoose.Types.ObjectId;
    senderName: string;
    message: string;
    type: 'text' | 'system';
    timestamp: Date;
}
export declare const Message: mongoose.Model<IMessageDocument, {}, {}, {}, mongoose.Document<unknown, {}, IMessageDocument, {}, {}> & IMessageDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Message.model.d.ts.map