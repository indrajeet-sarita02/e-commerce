import { Router } from 'express';
import { productController } from './product.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { upload } from '../../common/middleware/upload';
import { createProductSchema, updateProductSchema } from './product.validation';

const router = Router();

router.get('/', productController.getAll.bind(productController));
router.get('/id/:id', productController.getById.bind(productController));
router.get('/:slug', productController.getBySlug.bind(productController));
router.get('/:slug/related', productController.getRelated.bind(productController));

router.post('/', authenticate, authorize('admin', 'super_admin'), validate(createProductSchema), productController.create.bind(productController));
router.put('/:id', authenticate, authorize('admin', 'super_admin'), validate(updateProductSchema), productController.update.bind(productController));
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), productController.delete.bind(productController));
router.patch('/:id/status', authenticate, authorize('admin', 'super_admin'), productController.toggleStatus.bind(productController));
router.post('/:id/duplicate', authenticate, authorize('admin', 'super_admin'), productController.duplicate.bind(productController));

router.post('/:id/images', authenticate, authorize('admin', 'super_admin'), upload.single('image'), productController.addImage.bind(productController));
router.delete('/:id/images/:imageId', authenticate, authorize('admin', 'super_admin'), productController.deleteImage.bind(productController));
router.patch('/:id/images/order', authenticate, authorize('admin', 'super_admin'), productController.reorderImages.bind(productController));

export default router;
