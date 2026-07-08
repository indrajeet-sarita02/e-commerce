import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { qaService } from './qa.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class QaController {
  async getByProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const qas = await qaService.getByProduct(req.params.productId);
      sendSuccess(res, qas);
    } catch (err) { next(err); }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const qa = await qaService.create(req.params.productId, req.user!.userId, req.body.question);
      sendCreated(res, qa);
    } catch (err) { next(err); }
  }

  async answer(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const qa = await qaService.answer(req.params.id, req.body.answer, req.user!.userId);
      sendSuccess(res, qa, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async moderate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const qa = await qaService.moderate(req.params.id, req.body.status);
      sendSuccess(res, qa, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await qaService.delete(req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }
}

export const qaController = new QaController();
