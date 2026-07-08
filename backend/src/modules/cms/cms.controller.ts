import { Request, Response, NextFunction } from 'express';
import { cmsService } from './cms.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class CmsController {
  async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const page = await cmsService.getBySlug(req.params.slug);
      sendSuccess(res, page);
    } catch (err) { next(err); }
  }

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const pages = await cmsService.getAll();
      sendSuccess(res, pages);
    } catch (err) { next(err); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const page = await cmsService.create(req.body);
      sendCreated(res, page);
    } catch (err) { next(err); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const page = await cmsService.update(req.params.id, req.body);
      sendSuccess(res, page, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await cmsService.delete(req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }
}

export const cmsController = new CmsController();
