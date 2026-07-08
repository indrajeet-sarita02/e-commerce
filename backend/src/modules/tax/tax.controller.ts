import { Request, Response, NextFunction } from 'express';
import { taxService } from './tax.service';
import { sendSuccess } from '../../common/utils/response';

export class TaxController {
  async getRates(req: Request, res: Response, next: NextFunction) {
    try {
      const rates = await taxService.getRates();
      sendSuccess(res, rates);
    } catch (err) { next(err); }
  }
}

export const taxController = new TaxController();
