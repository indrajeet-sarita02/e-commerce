import { Router } from 'express';
import { reportController } from './report.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';

const router = Router();

router.use(authenticate, authorize('admin', 'super_admin'));

router.get('/sales', reportController.sales.bind(reportController));
router.get('/revenue', reportController.revenue.bind(reportController));
router.get('/top-products', reportController.topProducts.bind(reportController));

export default router;
