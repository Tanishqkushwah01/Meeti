import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
export declare function createSchedule(req: AuthRequest, res: Response): Promise<void>;
export declare function getSchedules(req: AuthRequest, res: Response): Promise<void>;
export declare function updateSchedule(req: AuthRequest, res: Response): Promise<void>;
export declare function deleteSchedule(req: AuthRequest, res: Response): Promise<void>;
//# sourceMappingURL=schedule.controller.d.ts.map