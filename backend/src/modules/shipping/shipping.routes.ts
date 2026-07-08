import { Router } from 'express';
import { shippingController } from './shipping.controller';

const router = Router();

router.get('/methods', shippingController.getMethods.bind(shippingController));
router.post('/calculate', shippingController.calculate.bind(shippingController));

export default router;
