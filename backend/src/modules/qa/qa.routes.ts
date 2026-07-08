import { Router } from 'express';
import { qaController } from './qa.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createQaSchema, answerQaSchema, moderateQaSchema } from './qa.validation';

const router = Router();

router.get('/products/:productId/qa', qaController.getByProduct.bind(qaController));
router.post('/products/:productId/qa', authenticate, authorize('customer'), validate(createQaSchema), qaController.create.bind(qaController));
router.patch('/qa/:id/answer', authenticate, authorize('admin', 'super_admin'), validate(answerQaSchema), qaController.answer.bind(qaController));
router.patch('/qa/:id/status', authenticate, authorize('admin', 'super_admin'), validate(moderateQaSchema), qaController.moderate.bind(qaController));
router.delete('/qa/:id', authenticate, authorize('admin', 'super_admin'), qaController.delete.bind(qaController));

export default router;
