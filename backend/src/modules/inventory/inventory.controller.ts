import { Request, Response, NextFunction } from 'express';
import { inventoryService } from './inventory.service';
import { sendSuccess } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class InventoryController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await inventoryService.getAll();
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }

  async getByProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await inventoryService.getByProduct(req.params.productId);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }

  async adjustStock(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await inventoryService.adjustStock(req.params.productId, req.body.stock, req.body.lowStockThreshold);
      sendSuccess(res, data, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async getLowStock(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await inventoryService.getLowStock();
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }

  async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await inventoryService.getHistory(req.params.productId);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }
}

export const inventoryController = new InventoryController();
