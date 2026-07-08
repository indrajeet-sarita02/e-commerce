import { Router } from 'express';
import { notificationController } from './notification.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', notificationController.getUserNotifications.bind(notificationController));
router.patch('/:id/read', notificationController.markAsRead.bind(notificationController));
router.patch('/read-all', notificationController.markAllAsRead.bind(notificationController));
router.post('/send', authorize('admin', 'super_admin'), notificationController.sendBroadcast.bind(notificationController));
router.get('/settings', notificationController.getSettings.bind(notificationController));

export default router;
