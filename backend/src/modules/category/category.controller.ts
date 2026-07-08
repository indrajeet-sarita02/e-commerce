import { Request, Response, NextFunction } from 'express';
import { categoryService } from './category.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class CategoryController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await categoryService.getAll();
      sendSuccess(res, categories);
    } catch (err) { next(err); }
  }

  async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await categoryService.getBySlug(req.params.slug);
      sendSuccess(res, category);
    } catch (err) { next(err); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await categoryService.create(req.body);
      sendCreated(res, category);
    } catch (err) { next(err); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await categoryService.update(req.params.id, req.body);
      sendSuccess(res, category, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await categoryService.delete(req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async toggleStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await categoryService.toggleStatus(req.params.id);
      sendSuccess(res, category, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }
}

export const categoryController = new CategoryController();
