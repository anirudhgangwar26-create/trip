import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createQuestion,
  deleteQuestion,
  downloadQuestionCsvTemplate,
  importQuestionsCsv,
  listQuestions,
  updateQuestion,
} from '../controllers/questionController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { uploadCsv } from '../middleware/uploadMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createQuestionSchema, updateQuestionSchema } from '../validators/questionValidator.js';

const router = Router();

router.use(
  authenticate,
  requirePasswordChanged,
  authorizeRoles(USER_ROLES.TEACHER, USER_ROLES.SCHOOL_ADMIN),
  enforceTenant
);

router.get('/template', downloadQuestionCsvTemplate);
router.get('/', listQuestions);
router.post('/', authorizeRoles(USER_ROLES.TEACHER), validate(createQuestionSchema), createQuestion);
router.post(
  '/import',
  authorizeRoles(USER_ROLES.TEACHER),
  uploadCsv.single('file'),
  importQuestionsCsv
);
router.put(
  '/:id',
  authorizeRoles(USER_ROLES.TEACHER),
  validate(updateQuestionSchema),
  updateQuestion
);
router.delete('/:id', authorizeRoles(USER_ROLES.TEACHER), deleteQuestion);

export default router;
