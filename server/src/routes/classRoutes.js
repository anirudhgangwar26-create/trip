import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  assignClassTeachers,
  createClass,
  deleteClass,
  listClasses,
  updateClass,
} from '../controllers/classController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  assignClassTeachersSchema,
  createClassSchema,
  updateClassSchema,
} from '../validators/classValidator.js';

const router = Router();

router.use(authenticate, requirePasswordChanged, enforceTenant);

router.get('/', authorizeRoles(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.TEACHER), listClasses);
router.post('/', authorizeRoles(USER_ROLES.SCHOOL_ADMIN), validate(createClassSchema), createClass);
router.put(
  '/:id',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  validate(updateClassSchema),
  updateClass
);
router.put(
  '/:id/teachers',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  validate(assignClassTeachersSchema),
  assignClassTeachers
);
router.delete('/:id', authorizeRoles(USER_ROLES.SCHOOL_ADMIN), deleteClass);

export default router;
