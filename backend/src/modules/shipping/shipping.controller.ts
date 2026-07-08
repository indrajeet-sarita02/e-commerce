import { Request, Response, NextFunction } from 'express';
import { shippingService } from './shipping.service';
import { sendSuccess } from '../../common/utils/response';

export class ShippingController {
  async getMethods(req: Request, res: Response, next: NextFunction) {
    try {
      const methods = await shippingService.getMethods();
      sendSuccess(res, methods);
    } catch (err) { next(err); }
  }

  async calculate(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await shippingService.calculate(req.body.city, req.body.pincode, req.body.weight);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  }
}

export const shippingController = new ShippingController();
