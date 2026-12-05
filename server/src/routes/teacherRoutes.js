import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createTeacher,
  downloadTeacherCsvTemplate,
  importTeachersCsv,
  listTeachers,
  resetTeacherPassword,
  updateTeacher,
} from '../controllers/teacherController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { uploadCsv } from '../middleware/uploadMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createTeacherSchema, updateTeacherSchema } from '../validators/teacherValidator.js';

const router = Router();

router.use(
  authenticate,
  requirePasswordChanged,
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  enforceTenant
);

router.get('/template', downloadTeacherCsvTemplate);
router.get('/', listTeachers);
router.post('/', validate(createTeacherSchema), createTeacher);
router.post('/import', uploadCsv.single('file'), importTeachersCsv);
router.put('/:id', validate(updateTeacherSchema), updateTeacher);
router.post('/:id/reset-password', resetTeacherPassword);

export default router;
