import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import { listAuditLogs } from '../controllers/auditController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authenticate, requirePasswordChanged, authorizeRoles(USER_ROLES.ADMIN));

router.get('/', listAuditLogs);

export default router;
