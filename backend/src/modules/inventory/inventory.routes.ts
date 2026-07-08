import { Router } from 'express';
import { inventoryController } from './inventory.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { adjustStockSchema } from './inventory.validation';

const router = Router();

router.use(authenticate, authorize('admin', 'super_admin'));

router.get('/', inventoryController.getAll.bind(inventoryController));
router.get('/low-stock', inventoryController.getLowStock.bind(inventoryController));
router.get('/:productId', inventoryController.getByProduct.bind(inventoryController));
router.patch('/:productId', validate(adjustStockSchema), inventoryController.adjustStock.bind(inventoryController));
router.get('/:productId/history', inventoryController.getHistory.bind(inventoryController));

export default router;
