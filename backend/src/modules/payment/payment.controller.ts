import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { paymentService } from './payment.service';
import { sendSuccess, sendCreated } from '../../common/utils/response';

export class PaymentController {
  async createPaymentOrder(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const payment = await paymentService.createPaymentOrder(req.user!.userId, req.body.orderId, req.body.gateway);
      sendCreated(res, payment);
    } catch (err) { next(err); }
  }

  async verifyPayment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const payment = await paymentService.verifyPayment(req.body);
      sendSuccess(res, payment, 'Payment verified successfully');
    } catch (err) { next(err); }
  }

  async handleWebhook(req: Request, res: Response, next: NextFunction) {
    try {
      await paymentService.handleWebhook(req.body);
      sendSuccess(res, null, 'Webhook received');
    } catch (err) { next(err); }
  }

  async refund(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const payment = await paymentService.refund(req.user!.userId, req.params.id, req.body.amount, req.body.reason);
      sendSuccess(res, payment, 'Refund processed');
    } catch (err) { next(err); }
  }
}

export const paymentController = new PaymentController();
