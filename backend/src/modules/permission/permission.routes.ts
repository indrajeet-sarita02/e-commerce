import { Router } from 'express';
import { permissionController } from './permission.controller';
import { authenticate, authorize } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import { createPermissionSchema, updatePermissionSchema } from './permission.validation';

const router = Router();

router.use(authenticate);

router.get('/', authorize('super_admin', 'admin'), permissionController.getAll.bind(permissionController));
router.get('/grouped', authorize('super_admin', 'admin'), permissionController.getByGroup.bind(permissionController));
router.get('/:id', authorize('super_admin', 'admin'), permissionController.getById.bind(permissionController));
router.post('/', authorize('super_admin'), validate(createPermissionSchema), permissionController.create.bind(permissionController));
router.put('/:id', authorize('super_admin'), validate(updatePermissionSchema), permissionController.update.bind(permissionController));
router.delete('/:id', authorize('super_admin'), permissionController.delete.bind(permissionController));

export default router;
