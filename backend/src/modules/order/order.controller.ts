import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { orderService } from './order.service';
import { sendSuccess } from '../../common/utils/response';
import { getPaginationParams, getPaginationMeta } from '../../common/utils/pagination';
import { MESSAGES } from '../../common/constants';

export class OrderController {
  async getAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const pagination = getPaginationParams(req.query as Record<string, unknown>);
      const status = req.query.status as string | undefined;
      const { orders, total } = await orderService.getAll(pagination.page, pagination.limit, status);
      sendSuccess(res, orders, MESSAGES.FETCHED, 200, getPaginationMeta(total, pagination));
    } catch (err) { next(err); }
  }

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const order = await orderService.getById(req.params.id);
      sendSuccess(res, order);
    } catch (err) { next(err); }
  }

  async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const order = await orderService.updateStatus(
        req.params.id,
        req.body.status,
        req.body.note,
        req.user!.userId
      );
      sendSuccess(res, order, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async cancelOrder(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const isAdmin = req.user?.role === 'admin' || req.user?.role === 'super_admin';
      const order = await orderService.cancelOrder(req.params.id, req.user!.userId, req.body.reason, isAdmin);
      sendSuccess(res, order, 'Order cancelled');
    } catch (err) { next(err); }
  }

  async getTimeline(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const timeline = await orderService.getTimeline(req.params.id);
      sendSuccess(res, timeline);
    } catch (err) { next(err); }
  }

  async assignTracking(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const order = await orderService.assignTracking(req.params.id, req.body.trackingNumber, req.body.shippingMethod);
      sendSuccess(res, order, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }
}

export const orderController = new OrderController();
