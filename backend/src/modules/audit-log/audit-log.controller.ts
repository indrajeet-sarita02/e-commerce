import { Request, Response, NextFunction } from 'express';
import { auditLogService } from './audit-log.service';
import { sendSuccess } from '../../common/utils/response';

export class AuditLogController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const result = await auditLogService.getAll(page, limit);
      sendSuccess(res, result.logs);
    } catch (err) { next(err); }
  }

  async getByEntity(req: Request, res: Response, next: NextFunction) {
    try {
      const logs = await auditLogService.getByEntity(req.params.entityType, req.params.entityId);
      sendSuccess(res, logs);
    } catch (err) { next(err); }
  }
}

export const auditLogController = new AuditLogController();
