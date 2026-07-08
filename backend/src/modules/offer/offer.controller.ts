import { Request, Response, NextFunction } from 'express';
import { offerService } from './offer.service';
import { sendSuccess } from '../../common/utils/response';

export class OfferController {
  async getActive(req: Request, res: Response, next: NextFunction) {
    try {
      const offers = await offerService.getActive();
      sendSuccess(res, offers);
    } catch (err) { next(err); }
  }
}

export const offerController = new OfferController();
