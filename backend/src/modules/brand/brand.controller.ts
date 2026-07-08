import { Request, Response, NextFunction } from 'express';
import { brandService } from './brand.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class BrandController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const brands = await brandService.getAll();
      sendSuccess(res, brands);
    } catch (err) { next(err); }
  }

  async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const brand = await brandService.getBySlug(req.params.slug);
      sendSuccess(res, brand);
    } catch (err) { next(err); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const brand = await brandService.create(req.body);
      sendCreated(res, brand);
    } catch (err) { next(err); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const brand = await brandService.update(req.params.id, req.body);
      sendSuccess(res, brand, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await brandService.delete(req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }
}

export const brandController = new BrandController();
