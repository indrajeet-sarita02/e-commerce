import { Router } from 'express';
import { auditLogController } from './audit-log.controller';
import { authenticate } from '../../common/middleware/auth';
import { authorize } from '../../common/middleware/auth';

const router = Router();

router.use(authenticate, authorize('super_admin'));

router.get('/', auditLogController.getAll.bind(auditLogController));
router.get('/:entityType/:entityId', auditLogController.getByEntity.bind(auditLogController));

export default router;
