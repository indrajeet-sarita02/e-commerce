import { Router } from 'express';
import { adminController } from './admin.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';

const router = Router();

router.use(authenticate, authorize('admin', 'super_admin'));

router.get('/users', adminController.getUsers.bind(adminController));
router.get('/users/:id', adminController.getUserById.bind(adminController));
router.post('/users', adminController.createUser.bind(adminController));
router.delete('/users/:id', adminController.deleteUser.bind(adminController));

router.get('/customers', adminController.getCustomers.bind(adminController));
router.get('/customers/:id', adminController.getCustomerById.bind(adminController));
router.patch('/customers/:id', adminController.updateCustomer.bind(adminController));
router.patch('/customers/:id/status', adminController.toggleCustomerStatus.bind(adminController));
router.get('/customers/:id/orders', adminController.getCustomerOrders.bind(adminController));
router.get('/customers/:id/addresses', adminController.getCustomerAddresses.bind(adminController));

export default router;
