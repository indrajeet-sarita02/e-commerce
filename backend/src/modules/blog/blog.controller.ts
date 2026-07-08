import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { blogService } from './blog.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class BlogController {
  async getPublished(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await blogService.getPublished(page, limit);
      sendSuccess(res, result.posts);
    } catch (err) { next(err); }
  }

  async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const post = await blogService.getBySlug(req.params.slug);
      sendSuccess(res, post);
    } catch (err) { next(err); }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const post = await blogService.create(req.body, req.user!.userId);
      sendCreated(res, post);
    } catch (err) { next(err); }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const post = await blogService.update(req.params.id, req.body);
      sendSuccess(res, post, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await blogService.delete(req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async toggleStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const post = await blogService.toggleStatus(req.params.id, req.body.status);
      sendSuccess(res, post, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }
}

export const blogController = new BlogController();
