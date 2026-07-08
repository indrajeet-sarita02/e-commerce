import { Router } from 'express';
import { brandController } from './brand.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createBrandSchema, updateBrandSchema } from './brand.validation';

const router = Router();

router.get('/', brandController.getAll.bind(brandController));
router.get('/:slug', brandController.getBySlug.bind(brandController));
router.post('/', authenticate, authorize('admin', 'super_admin'), validate(createBrandSchema), brandController.create.bind(brandController));
router.put('/:id', authenticate, authorize('admin', 'super_admin'), validate(updateBrandSchema), brandController.update.bind(brandController));
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), brandController.delete.bind(brandController));

export default router;
