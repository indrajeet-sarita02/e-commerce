import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { returnService } from './return.service';
import { sendSuccess, sendCreated } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class ReturnController {
  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const ret = await returnService.requestReturn(req.user!.userId, req.body);
      sendCreated(res, ret);
    } catch (err) { next(err); }
  }

  async getAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const returns = await returnService.getAll();
      sendSuccess(res, returns);
    } catch (err) { next(err); }
  }

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const ret = await returnService.getById(req.params.id);
      sendSuccess(res, ret);
    } catch (err) { next(err); }
  }

  async approve(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const ret = await returnService.approve(req.params.id);
      sendSuccess(res, ret, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async pickup(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const ret = await returnService.markPickedUp(req.params.id);
      sendSuccess(res, ret, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async refund(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const ret = await returnService.processRefund(req.params.id, req.body.refundAmount);
      sendSuccess(res, ret, 'Refund processed');
    } catch (err) { next(err); }
  }

  async reject(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const ret = await returnService.reject(req.params.id, req.body.adminNote);
      sendSuccess(res, ret, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }
}

export const returnController = new ReturnController();
