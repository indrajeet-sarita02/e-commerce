import { Router } from 'express';
import { cmsController } from './cms.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createCmsPageSchema, updateCmsPageSchema } from './cms.validation';

const router = Router();

router.get('/:slug', cmsController.getBySlug.bind(cmsController));
router.get('/', authenticate, authorize('admin', 'super_admin'), cmsController.getAll.bind(cmsController));
router.post('/', authenticate, authorize('admin', 'super_admin'), validate(createCmsPageSchema), cmsController.create.bind(cmsController));
router.put('/:id', authenticate, authorize('admin', 'super_admin'), validate(updateCmsPageSchema), cmsController.update.bind(cmsController));
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), cmsController.delete.bind(cmsController));

export default router;
