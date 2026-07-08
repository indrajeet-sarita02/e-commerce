import { Router } from 'express';
import { userController } from './user.controller';
import { authenticate } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createAddressSchema, updateAddressSchema, addWishlistSchema } from './user.validation';

const router = Router();

router.use(authenticate);

router.get('/addresses', userController.getAddresses.bind(userController));
router.post('/addresses', validate(createAddressSchema), userController.createAddress.bind(userController));
router.patch('/addresses/:id', validate(updateAddressSchema), userController.updateAddress.bind(userController));
router.delete('/addresses/:id', userController.deleteAddress.bind(userController));
router.patch('/addresses/:id/default', userController.setDefaultAddress.bind(userController));

router.get('/wishlist', userController.getWishlist.bind(userController));
router.post('/wishlist', validate(addWishlistSchema), userController.addToWishlist.bind(userController));
router.delete('/wishlist/:productId', userController.removeFromWishlist.bind(userController));

router.get('/orders', userController.getOrders.bind(userController));
router.get('/orders/:id', userController.getOrderDetail.bind(userController));

router.get('/reviews', userController.getReviews.bind(userController));
router.get('/loyalty-points', userController.getLoyaltyPoints.bind(userController));
router.get('/gift-cards', userController.getGiftCards.bind(userController));
router.post('/gift-cards/redeem', userController.redeemGiftCard.bind(userController));

export default router;
