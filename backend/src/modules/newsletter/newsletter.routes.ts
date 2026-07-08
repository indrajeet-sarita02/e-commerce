import { Router } from 'express';
import { newsletterController } from './newsletter.controller';

const router = Router();

router.post('/subscribe', newsletterController.subscribe.bind(newsletterController));

export default router;
