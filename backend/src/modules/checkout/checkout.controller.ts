import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { checkoutService } from './checkout.service';
import { sendSuccess, sendCreated } from '../../common/utils/response';

export class CheckoutController {
  async getSummary(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const summary = await checkoutService.getSummary(req.user!.userId);
      sendSuccess(res, summary);
    } catch (err) { next(err); }
  }

  async placeOrder(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const order = await checkoutService.placeOrder(req.user!.userId, req.body);
      sendCreated(res, order, 'Order placed successfully');
    } catch (err) { next(err); }
  }
}

export const checkoutController = new CheckoutController();
