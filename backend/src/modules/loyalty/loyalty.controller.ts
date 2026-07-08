import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { loyaltyService } from './loyalty.service';
import { sendSuccess } from '../../common/utils/response';

export class LoyaltyController {
  async getBalance(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await loyaltyService.getBalance(req.user!.userId);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }

  async getHistory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const history = await loyaltyService.getHistory(req.user!.userId);
      sendSuccess(res, history);
    } catch (err) { next(err); }
  }
}

export const loyaltyController = new LoyaltyController();
