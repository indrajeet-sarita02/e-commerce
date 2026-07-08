import { Router } from 'express';
import { giftCardController } from './gift-card.controller';
import { authenticate } from '../../common/middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', giftCardController.create.bind(giftCardController));
router.post('/redeem', giftCardController.redeem.bind(giftCardController));
router.get('/:code', giftCardController.checkBalance.bind(giftCardController));

export default router;
