import { Request, Response, NextFunction } from 'express';
import { dashboardService } from './dashboard.service';
import { sendSuccess } from '../../common/utils/response';

export class DashboardController {
  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await dashboardService.getStats();
      sendSuccess(res, stats);
    } catch (err) { next(err); }
  }

  async getRecentOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const orders = await dashboardService.getRecentOrders();
      sendSuccess(res, orders);
    } catch (err) { next(err); }
  }

  async getRevenueChart(req: Request, res: Response, next: NextFunction) {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const data = await dashboardService.getRevenueChart(days);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }

  async getLowStock(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await dashboardService.getLowStock();
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }
}

export const dashboardController = new DashboardController();
