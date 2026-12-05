import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createStudent,
  downloadStudentCsvTemplate,
  importStudentsCsv,
  listStudents,
  resetStudentPassword,
  updateStudent,
} from '../controllers/studentController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { uploadCsv } from '../middleware/uploadMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createStudentSchema,
  importStudentCsvBodySchema,
  updateStudentSchema,
} from '../validators/studentValidator.js';

const router = Router();

router.use(
  authenticate,
  requirePasswordChanged,
  authorizeRoles(USER_ROLES.TEACHER, USER_ROLES.SCHOOL_ADMIN),
  enforceTenant
);

router.get('/template', downloadStudentCsvTemplate);
router.get('/', listStudents);
router.post('/', authorizeRoles(USER_ROLES.TEACHER), validate(createStudentSchema), createStudent);
router.post(
  '/import',
  authorizeRoles(USER_ROLES.TEACHER),
  uploadCsv.single('file'),
  validate(importStudentCsvBodySchema),
  importStudentsCsv
);
router.put(
  '/:id',
  authorizeRoles(USER_ROLES.TEACHER),
  validate(updateStudentSchema),
  updateStudent
);
router.post('/:id/reset-password', authorizeRoles(USER_ROLES.TEACHER), resetStudentPassword);

export default router;
