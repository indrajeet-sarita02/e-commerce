import { Router } from 'express';
import { offerController } from './offer.controller';

const router = Router();

router.get('/', offerController.getActive.bind(offerController));

export default router;
