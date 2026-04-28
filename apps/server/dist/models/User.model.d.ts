import mongoose, { Document } from 'mongoose';
export interface IUserDocument extends Document {
    name: string;
    email: string;
    password?: string;
    image?: string;
    provider: 'credentials' | 'google';
    isVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare const User: mongoose.Model<IUserDocument, {}, {}, {}, mongoose.Document<unknown, {}, IUserDocument, {}, {}> & IUserDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=User.model.d.ts.map