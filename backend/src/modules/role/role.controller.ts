import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { roleService } from './role.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { MESSAGES } from '../../common/constants';

export class RoleController {
  async getAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const roles = await roleService.getAll();
      sendSuccess(res, roles);
    } catch (err) { next(err); }
  }

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const role = await roleService.getById(req.params.id);
      sendSuccess(res, role);
    } catch (err) { next(err); }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const role = await roleService.create(req.body);
      sendCreated(res, role);
    } catch (err) { next(err); }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const role = await roleService.update(req.params.id, req.body);
      sendSuccess(res, role, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await roleService.delete(req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async assignPermissions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const role = await roleService.assignPermissions(req.params.id, req.body.permissionIds);
      sendSuccess(res, role, 'Permissions assigned successfully');
    } catch (err) { next(err); }
  }

  async getPermissions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const permissions = await roleService.getPermissions(req.params.id);
      sendSuccess(res, permissions);
    } catch (err) { next(err); }
  }

  async assignToUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { userId, roleId } = req.body;
      await roleService.assignToUser(userId, roleId);
      sendSuccess(res, null, 'Role assigned to user');
    } catch (err) { next(err); }
  }

  async removeFromUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await roleService.removeFromUser(req.params.userId, req.params.roleId);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async getUserRoles(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const roles = await roleService.getUserRoles(req.params.userId);
      sendSuccess(res, roles);
    } catch (err) { next(err); }
  }
}

export const roleController = new RoleController();
