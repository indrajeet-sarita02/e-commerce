import { Router } from 'express';
import { loyaltyController } from './loyalty.controller';
import { authenticate } from '../../common/middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/balance', loyaltyController.getBalance.bind(loyaltyController));
router.get('/history', loyaltyController.getHistory.bind(loyaltyController));

export default router;
