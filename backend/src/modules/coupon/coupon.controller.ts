import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { couponService } from './coupon.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class CouponController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const coupons = await couponService.getAll();
      sendSuccess(res, coupons);
    } catch (err) { next(err); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const coupon = await couponService.getById(req.params.id);
      sendSuccess(res, coupon);
    } catch (err) { next(err); }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const coupon = await couponService.create(req.body, req.user!.userId);
      sendCreated(res, coupon);
    } catch (err) { next(err); }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const coupon = await couponService.update(req.params.id, req.body);
      sendSuccess(res, coupon, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await couponService.delete(req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async validate(req: Request, res: Response, next: NextFunction) {
    try {
      const coupon = await couponService.validate(req.body.code, req.body.cartTotal);
      sendSuccess(res, coupon);
    } catch (err) { next(err); }
  }
}

export const couponController = new CouponController();
