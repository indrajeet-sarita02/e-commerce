import { Router } from 'express';
import { reviewController } from './review.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createReviewSchema, updateReviewSchema } from './review.validation';

const router = Router();

router.get('/products/:productId/reviews', reviewController.getByProduct.bind(reviewController));
router.post('/products/:productId/reviews', authenticate, authorize('customer'), validate(createReviewSchema), reviewController.create.bind(reviewController));
router.patch('/reviews/:id', authenticate, authorize('admin', 'super_admin'), validate(updateReviewSchema), reviewController.moderate.bind(reviewController));
router.delete('/reviews/:id', authenticate, authorize('admin', 'super_admin'), reviewController.delete.bind(reviewController));

export default router;
