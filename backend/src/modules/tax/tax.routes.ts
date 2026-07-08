import { Router } from 'express';
import { taxController } from './tax.controller';

const router = Router();

router.get('/tax-rates', taxController.getRates.bind(taxController));

export default router;
