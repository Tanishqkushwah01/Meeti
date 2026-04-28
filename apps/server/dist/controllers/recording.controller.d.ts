import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
export declare function uploadRecording(req: AuthRequest, res: Response): Promise<void>;
export declare function getRecordings(req: AuthRequest, res: Response): Promise<void>;
export declare function deleteRecording(req: AuthRequest, res: Response): Promise<void>;
//# sourceMappingURL=recording.controller.d.ts.map