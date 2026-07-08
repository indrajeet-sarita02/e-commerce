import { Request, Response, NextFunction } from 'express';
import { reportService } from './report.service';
import { sendSuccess } from '../../common/utils/response';

export class ReportController {
  async sales(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await reportService.sales(req.query.startDate as string, req.query.endDate as string);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }

  async revenue(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await reportService.revenue(req.query.startDate as string, req.query.endDate as string);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }

  async topProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await reportService.topProducts(parseInt(req.query.limit as string) || 10);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }
}

export const reportController = new ReportController();
