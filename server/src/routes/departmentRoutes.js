import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createDepartment,
  deleteDepartment,
  listDepartments,
  updateDepartment,
} from '../controllers/departmentController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createDepartmentSchema,
  updateDepartmentSchema,
} from '../validators/departmentValidator.js';

const router = Router();

router.use(authenticate, requirePasswordChanged, enforceTenant);

router.get(
  '/',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.TEACHER),
  listDepartments
);
router.post(
  '/',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  validate(createDepartmentSchema),
  createDepartment
);
router.put(
  '/:id',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  validate(updateDepartmentSchema),
  updateDepartment
);
router.delete('/:id', authorizeRoles(USER_ROLES.SCHOOL_ADMIN), deleteDepartment);

export default router;
