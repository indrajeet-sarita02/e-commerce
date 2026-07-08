import { Router } from 'express';
import { couponController } from './coupon.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createCouponSchema, updateCouponSchema, validateCouponSchema } from './coupon.validation';

const router = Router();

router.get('/', authenticate, authorize('admin', 'super_admin'), couponController.getAll.bind(couponController));
router.get('/:id', authenticate, authorize('admin', 'super_admin'), couponController.getById.bind(couponController));
router.post('/', authenticate, authorize('admin', 'super_admin'), validate(createCouponSchema), couponController.create.bind(couponController));
router.put('/:id', authenticate, authorize('admin', 'super_admin'), validate(updateCouponSchema), couponController.update.bind(couponController));
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), couponController.delete.bind(couponController));
router.post('/validate', validate(validateCouponSchema), couponController.validate.bind(couponController));

export default router;
