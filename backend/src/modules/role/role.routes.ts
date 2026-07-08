import { Router } from 'express';
import { roleController } from './role.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize, requirePermission } from '../../common/middleware/auth';
import { validate } from '../../common/middleware/validate';
import {
  createRoleSchema,
  updateRoleSchema,
  assignRoleSchema,
  assignPermissionSchema,
} from './role.validation';

const router = Router();

router.use(authenticate);

router.get('/', authorize('super_admin', 'admin'), roleController.getAll.bind(roleController));
router.get('/:id', authorize('super_admin', 'admin'), roleController.getById.bind(roleController));
router.post('/', authorize('super_admin'), validate(createRoleSchema), roleController.create.bind(roleController));
router.put('/:id', authorize('super_admin'), validate(updateRoleSchema), roleController.update.bind(roleController));
router.delete('/:id', authorize('super_admin'), roleController.delete.bind(roleController));

router.post('/:id/permissions', authorize('super_admin'), validate(assignPermissionSchema), roleController.assignPermissions.bind(roleController));
router.get('/:id/permissions', authorize('super_admin', 'admin'), roleController.getPermissions.bind(roleController));

router.post('/assign', authorize('super_admin'), validate(assignRoleSchema), roleController.assignToUser.bind(roleController));
router.delete('/:userId/roles/:roleId', authorize('super_admin'), roleController.removeFromUser.bind(roleController));
router.get('/user/:userId', authorize('super_admin', 'admin'), roleController.getUserRoles.bind(roleController));

export default router;
