import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createYear,
  deleteYear,
  listYears,
  updateYear,
} from '../controllers/yearController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createYearSchema, updateYearSchema } from '../validators/yearValidator.js';

const router = Router();

router.use(authenticate, requirePasswordChanged, enforceTenant);

router.get('/', authorizeRoles(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.TEACHER), listYears);
router.post('/', authorizeRoles(USER_ROLES.SCHOOL_ADMIN), validate(createYearSchema), createYear);
router.put('/:id', authorizeRoles(USER_ROLES.SCHOOL_ADMIN), validate(updateYearSchema), updateYear);
router.delete('/:id', authorizeRoles(USER_ROLES.SCHOOL_ADMIN), deleteYear);

export default router;
