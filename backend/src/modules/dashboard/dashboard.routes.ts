import { Router } from 'express';
import { dashboardController } from './dashboard.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';

const router = Router();

router.use(authenticate, authorize('admin', 'super_admin'));

router.get('/stats', dashboardController.getStats.bind(dashboardController));
router.get('/recent-orders', dashboardController.getRecentOrders.bind(dashboardController));
router.get('/revenue-chart', dashboardController.getRevenueChart.bind(dashboardController));
router.get('/low-stock', dashboardController.getLowStock.bind(dashboardController));

export default router;
