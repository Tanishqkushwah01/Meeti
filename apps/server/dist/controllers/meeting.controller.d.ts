import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
export declare function createMeeting(req: AuthRequest, res: Response): Promise<void>;
export declare function getMeeting(req: AuthRequest, res: Response): Promise<void>;
export declare function updateMeeting(req: AuthRequest, res: Response): Promise<void>;
export declare function deleteMeeting(req: AuthRequest, res: Response): Promise<void>;
export declare function getMeetingHistory(req: AuthRequest, res: Response): Promise<void>;
export declare function getMeetingMessages(req: AuthRequest, res: Response): Promise<void>;
//# sourceMappingURL=meeting.controller.d.ts.map