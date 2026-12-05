import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createSubject,
  deleteSubject,
  listSubjects,
  updateSubject,
} from '../controllers/subjectController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createSubjectSchema, updateSubjectSchema } from '../validators/subjectValidator.js';

const router = Router();

router.use(authenticate, requirePasswordChanged, enforceTenant);

router.get(
  '/',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.TEACHER, USER_ROLES.STUDENT),
  listSubjects
);
router.post(
  '/',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  validate(createSubjectSchema),
  createSubject
);
router.put(
  '/:id',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  validate(updateSubjectSchema),
  updateSubject
);
router.delete('/:id', authorizeRoles(USER_ROLES.SCHOOL_ADMIN), deleteSubject);

export default router;
