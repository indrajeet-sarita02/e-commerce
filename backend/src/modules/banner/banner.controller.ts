import { Request, Response, NextFunction } from 'express';
import { bannerService } from './banner.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class BannerController {
  async getActive(req: Request, res: Response, next: NextFunction) {
    try {
      const banners = await bannerService.getActive(req.query.type as string);
      sendSuccess(res, banners);
    } catch (err) { next(err); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const banner = await bannerService.create(req.body);
      sendCreated(res, banner);
    } catch (err) { next(err); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const banner = await bannerService.update(req.params.id, req.body);
      sendSuccess(res, banner, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await bannerService.delete(req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async toggleStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const banner = await bannerService.toggleStatus(req.params.id);
      sendSuccess(res, banner, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }
}

export const bannerController = new BannerController();
