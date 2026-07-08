import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { reviewService } from './review.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class ReviewController {
  async getByProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await reviewService.getByProduct(req.params.productId, page, limit);
      sendSuccess(res, result.reviews);
    } catch (err) { next(err); }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const review = await reviewService.create(req.params.productId, req.user!.userId, req.body);
      sendCreated(res, review);
    } catch (err) { next(err); }
  }

  async moderate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const review = await reviewService.moderate(req.params.id, req.body.isApproved);
      sendSuccess(res, review, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await reviewService.delete(req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }
}

export const reviewController = new ReviewController();
