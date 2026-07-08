import { Router } from 'express';
import { paymentController } from './payment.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createPaymentOrderSchema, refundSchema } from './payment.validation';

const router = Router();

router.post('/create-order', authenticate, validate(createPaymentOrderSchema), paymentController.createPaymentOrder.bind(paymentController));
router.post('/verify', authenticate, paymentController.verifyPayment.bind(paymentController));
router.post('/webhook', paymentController.handleWebhook.bind(paymentController));
router.post('/:id/refund', authenticate, authorize('admin', 'super_admin'), validate(refundSchema), paymentController.refund.bind(paymentController));

export default router;
