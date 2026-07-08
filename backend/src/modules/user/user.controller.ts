import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { userService } from './user.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { getPaginationParams, getPaginationMeta } from '../../common/utils/pagination';
import { MESSAGES } from '../../common/constants';

export class UserController {
  async getAddresses(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const addresses = await userService.getAddresses(req.user!.userId);
      sendSuccess(res, addresses);
    } catch (err) { next(err); }
  }

  async createAddress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const address = await userService.createAddress(req.user!.userId, req.body);
      sendCreated(res, address);
    } catch (err) { next(err); }
  }

  async updateAddress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const address = await userService.updateAddress(req.user!.userId, req.params.id, req.body);
      sendSuccess(res, address, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async deleteAddress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await userService.deleteAddress(req.user!.userId, req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async setDefaultAddress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const address = await userService.setDefaultAddress(req.user!.userId, req.params.id);
      sendSuccess(res, address, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async getWishlist(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const wishlist = await userService.getWishlist(req.user!.userId);
      sendSuccess(res, wishlist);
    } catch (err) { next(err); }
  }

  async addToWishlist(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { productId, variantId } = req.body;
      const item = await userService.addToWishlist(req.user!.userId, productId, variantId);
      sendCreated(res, item);
    } catch (err) { next(err); }
  }

  async removeFromWishlist(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await userService.removeFromWishlist(req.user!.userId, req.params.productId);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async getOrders(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const pagination = getPaginationParams(req.query as Record<string, unknown>);
      const result = await userService.getUserOrders(req.user!.userId, pagination.page, pagination.limit);
      sendSuccess(res, result.orders, MESSAGES.FETCHED, 200, getPaginationMeta(result.total, pagination));
    } catch (err) { next(err); }
  }

  async getOrderDetail(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const order = await userService.getOrderDetail(req.user!.userId, req.params.id);
      sendSuccess(res, order);
    } catch (err) { next(err); }
  }

  async getReviews(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const reviews = await userService.getUserReviews(req.user!.userId);
      sendSuccess(res, reviews);
    } catch (err) { next(err); }
  }

  async getLoyaltyPoints(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await userService.getLoyaltyPoints(req.user!.userId);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }

  async getGiftCards(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const cards = await userService.getGiftCards(req.user!.userId);
      sendSuccess(res, cards);
    } catch (err) { next(err); }
  }

  async redeemGiftCard(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const card = await userService.redeemGiftCard(req.user!.userId, req.body.code);
      sendSuccess(res, card);
    } catch (err) { next(err); }
  }
}

export const userController = new UserController();
