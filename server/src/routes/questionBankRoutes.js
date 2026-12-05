import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  addQuestionsToBank,
  createQuestionBank,
  deleteQuestionBank,
  getQuestionBankById,
  listQuestionBanks,
  removeQuestionFromBank,
  updateQuestionBank,
} from '../controllers/questionBankController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  bankQuestionsSchema,
  createQuestionBankSchema,
  updateQuestionBankSchema,
} from '../validators/questionBankValidator.js';

const router = Router();

router.use(
  authenticate,
  requirePasswordChanged,
  authorizeRoles(USER_ROLES.TEACHER, USER_ROLES.SCHOOL_ADMIN),
  enforceTenant
);

router.get('/', listQuestionBanks);
router.get('/:id', getQuestionBankById);
router.post(
  '/',
  authorizeRoles(USER_ROLES.TEACHER),
  validate(createQuestionBankSchema),
  createQuestionBank
);
router.put(
  '/:id',
  authorizeRoles(USER_ROLES.TEACHER),
  validate(updateQuestionBankSchema),
  updateQuestionBank
);
router.post(
  '/:id/questions',
  authorizeRoles(USER_ROLES.TEACHER),
  validate(bankQuestionsSchema),
  addQuestionsToBank
);
router.delete(
  '/:id/questions/:questionId',
  authorizeRoles(USER_ROLES.TEACHER),
  removeQuestionFromBank
);
router.delete('/:id', authorizeRoles(USER_ROLES.TEACHER), deleteQuestionBank);

export default router;
