import { Router } from 'express';
import { blogController } from './blog.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createBlogPostSchema, updateBlogPostSchema } from './blog.validation';

const router = Router();

router.get('/', blogController.getPublished.bind(blogController));
router.get('/:slug', blogController.getBySlug.bind(blogController));
router.post('/', authenticate, authorize('admin', 'super_admin'), validate(createBlogPostSchema), blogController.create.bind(blogController));
router.put('/:id', authenticate, authorize('admin', 'super_admin'), validate(updateBlogPostSchema), blogController.update.bind(blogController));
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), blogController.delete.bind(blogController));
router.patch('/:id/status', authenticate, authorize('admin', 'super_admin'), blogController.toggleStatus.bind(blogController));

export default router;
