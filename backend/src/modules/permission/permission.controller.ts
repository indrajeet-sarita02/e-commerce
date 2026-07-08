import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { permissionService } from './permission.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class PermissionController {
  async getAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const permissions = await permissionService.getAll();
      sendSuccess(res, permissions);
    } catch (err) { next(err); }
  }

  async getByGroup(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const grouped = await permissionService.getByGroup();
      sendSuccess(res, grouped);
    } catch (err) { next(err); }
  }

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const permission = await permissionService.getById(req.params.id);
      sendSuccess(res, permission);
    } catch (err) { next(err); }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const permission = await permissionService.create(req.body);
      sendCreated(res, permission);
    } catch (err) { next(err); }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const permission = await permissionService.update(req.params.id, req.body);
      sendSuccess(res, permission, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await permissionService.delete(req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }
}

export const permissionController = new PermissionController();
