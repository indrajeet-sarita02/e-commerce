import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { giftCardService } from './gift-card.service';
import { sendSuccess, sendCreated } from '../../common/utils/response';

export class GiftCardController {
  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const card = await giftCardService.create(req.body);
      sendCreated(res, card);
    } catch (err) { next(err); }
  }

  async redeem(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const card = await giftCardService.redeem(req.body.code);
      sendSuccess(res, card);
    } catch (err) { next(err); }
  }

  async checkBalance(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const info = await giftCardService.checkBalance(req.params.code);
      sendSuccess(res, info);
    } catch (err) { next(err); }
  }
}

export const giftCardController = new GiftCardController();
