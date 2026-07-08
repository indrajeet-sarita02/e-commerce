import { Router } from 'express';
import { checkoutController } from './checkout.controller';
import { authenticate } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { checkoutSchema } from './checkout.validation';

const router = Router();

router.use(authenticate);

router.get('/summary', checkoutController.getSummary.bind(checkoutController));
router.post('/place-order', validate(checkoutSchema), checkoutController.placeOrder.bind(checkoutController));

export default router;
