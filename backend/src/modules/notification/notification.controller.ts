import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { notificationService } from './notification.service';
import { sendSuccess } from '../../common/utils/response';

export class NotificationController {
  async getUserNotifications(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const notifications = await notificationService.getUserNotifications(req.user!.userId);
      sendSuccess(res, notifications);
    } catch (err) { next(err); }
  }

  async markAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await notificationService.markAsRead(req.user!.userId, req.params.id);
      sendSuccess(res, null, 'Marked as read');
    } catch (err) { next(err); }
  }

  async markAllAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await notificationService.markAllAsRead(req.user!.userId);
      sendSuccess(res, null, 'All marked as read');
    } catch (err) { next(err); }
  }

  async sendBroadcast(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const notification = await notificationService.sendBroadcast(req.body);
      sendSuccess(res, notification, 'Broadcast sent');
    } catch (err) { next(err); }
  }

  async getSettings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const settings = await notificationService.getSettings(req.user!.userId);
      sendSuccess(res, settings);
    } catch (err) { next(err); }
  }
}

export const notificationController = new NotificationController();
