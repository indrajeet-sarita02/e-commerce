import { Router } from 'express';
import { categoryController } from './category.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createCategorySchema, updateCategorySchema } from './category.validation';

const router = Router();

router.get('/', categoryController.getAll.bind(categoryController));
router.get('/:slug', categoryController.getBySlug.bind(categoryController));
router.post('/', authenticate, authorize('admin', 'super_admin'), validate(createCategorySchema), categoryController.create.bind(categoryController));
router.put('/:id', authenticate, authorize('admin', 'super_admin'), validate(updateCategorySchema), categoryController.update.bind(categoryController));
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), categoryController.delete.bind(categoryController));
router.patch('/:id/status', authenticate, authorize('admin', 'super_admin'), categoryController.toggleStatus.bind(categoryController));

export default router;
