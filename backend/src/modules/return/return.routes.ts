import { Router } from 'express';
import { returnController } from './return.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createReturnSchema, processReturnSchema } from './return.validation';

const router = Router();

router.post('/', authenticate, authorize('customer'), validate(createReturnSchema), returnController.create.bind(returnController));
router.get('/', authenticate, authorize('admin', 'super_admin'), returnController.getAll.bind(returnController));
router.get('/:id', authenticate, returnController.getById.bind(returnController));
router.patch('/:id/approve', authenticate, authorize('admin', 'super_admin'), returnController.approve.bind(returnController));
router.patch('/:id/pickup', authenticate, authorize('admin', 'super_admin'), returnController.pickup.bind(returnController));
router.patch('/:id/refund', authenticate, authorize('admin', 'super_admin'), returnController.refund.bind(returnController));
router.patch('/:id/reject', authenticate, authorize('admin', 'super_admin'), validate(processReturnSchema), returnController.reject.bind(returnController));

export default router;
