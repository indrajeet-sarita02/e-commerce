import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { cartService } from './cart.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class CartController {
  async getCart(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const items = await cartService.getCart(req.user!.userId);
      sendSuccess(res, items);
    } catch (err) { next(err); }
  }

  async addItem(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { productId, variantId, quantity } = req.body;
      const item = await cartService.addItem(req.user!.userId, productId, quantity || 1, variantId);
      sendCreated(res, item);
    } catch (err) { next(err); }
  }

  async updateItem(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const item = await cartService.updateItemQuantity(req.user!.userId, req.params.id, req.body.quantity);
      sendSuccess(res, item, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async removeItem(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await cartService.removeItem(req.user!.userId, req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async toggleSaveForLater(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const item = await cartService.toggleSaveForLater(req.user!.userId, req.params.id);
      sendSuccess(res, item, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async getSavedItems(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const items = await cartService.getSavedItems(req.user!.userId);
      sendSuccess(res, items);
    } catch (err) { next(err); }
  }

  async moveToCart(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const item = await cartService.moveToCart(req.user!.userId, req.params.id);
      sendSuccess(res, item, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async clearCart(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await cartService.clearCart(req.user!.userId);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async applyCoupon(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const coupon = await cartService.applyCoupon(req.user!.userId, req.body.code);
      sendSuccess(res, coupon);
    } catch (err) { next(err); }
  }
}

export const cartController = new CartController();
