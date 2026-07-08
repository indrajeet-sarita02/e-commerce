import { Router } from 'express';
import { cartController } from './cart.controller';
import { authenticate } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { addItemSchema, updateItemSchema, applyCouponSchema } from './cart.validation';

const router = Router();

router.use(authenticate);

router.get('/', cartController.getCart.bind(cartController));
router.post('/items', validate(addItemSchema), cartController.addItem.bind(cartController));
router.patch('/items/:id', validate(updateItemSchema), cartController.updateItem.bind(cartController));
router.delete('/items/:id', cartController.removeItem.bind(cartController));
router.post('/items/:id/save-for-later', cartController.toggleSaveForLater.bind(cartController));
router.get('/saved', cartController.getSavedItems.bind(cartController));
router.post('/saved/:id/move-to-cart', cartController.moveToCart.bind(cartController));
router.delete('/', cartController.clearCart.bind(cartController));
router.post('/apply-coupon', validate(applyCouponSchema), cartController.applyCoupon.bind(cartController));

export default router;
