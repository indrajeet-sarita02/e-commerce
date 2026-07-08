import { Router } from 'express';
import { bannerController } from './banner.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createBannerSchema, updateBannerSchema } from './banner.validation';

const router = Router();

router.get('/', bannerController.getActive.bind(bannerController));
router.post('/', authenticate, authorize('admin', 'super_admin'), validate(createBannerSchema), bannerController.create.bind(bannerController));
router.put('/:id', authenticate, authorize('admin', 'super_admin'), validate(updateBannerSchema), bannerController.update.bind(bannerController));
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), bannerController.delete.bind(bannerController));
router.patch('/:id/status', authenticate, authorize('admin', 'super_admin'), bannerController.toggleStatus.bind(bannerController));

export default router;
