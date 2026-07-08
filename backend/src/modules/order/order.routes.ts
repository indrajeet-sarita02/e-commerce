import { Router } from 'express';
import { orderController } from './order.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { updateOrderStatusSchema, cancelOrderSchema, assignTrackingSchema } from './order.validation';

const router = Router();

router.use(authenticate);

router.get('/', authorize('admin', 'super_admin'), orderController.getAll.bind(orderController));
router.get('/:id', authorize('admin', 'super_admin'), orderController.getById.bind(orderController));
router.patch('/:id/status', authorize('admin', 'super_admin'), validate(updateOrderStatusSchema), orderController.updateStatus.bind(orderController));
router.post('/:id/cancel', validate(cancelOrderSchema), orderController.cancelOrder.bind(orderController));
router.get('/:id/timeline', orderController.getTimeline.bind(orderController));
router.post('/:id/assign-tracking', authorize('admin', 'super_admin'), validate(assignTrackingSchema), orderController.assignTracking.bind(orderController));

export default router;
