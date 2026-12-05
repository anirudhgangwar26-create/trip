import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  assignQuizClasses,
  closeQuiz,
  createQuiz,
  deleteQuiz,
  duplicateQuiz,
  getQuizById,
  listQuizzes,
  publishQuiz,
  updateQuiz,
} from '../controllers/quizController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  assignQuizClassesSchema,
  createQuizSchema,
  updateQuizSchema,
} from '../validators/quizValidator.js';

const router = Router();

router.use(authenticate, requirePasswordChanged, enforceTenant);

router.get('/', listQuizzes);
router.get('/:id', getQuizById);
router.post('/', authorizeRoles(USER_ROLES.TEACHER), validate(createQuizSchema), createQuiz);
router.put('/:id', authorizeRoles(USER_ROLES.TEACHER), validate(updateQuizSchema), updateQuiz);
router.put(
  '/:id/classes',
  authorizeRoles(USER_ROLES.TEACHER),
  validate(assignQuizClassesSchema),
  assignQuizClasses
);
router.post('/:id/publish', authorizeRoles(USER_ROLES.TEACHER), publishQuiz);
router.post('/:id/close', authorizeRoles(USER_ROLES.TEACHER), closeQuiz);
router.post('/:id/duplicate', authorizeRoles(USER_ROLES.TEACHER), duplicateQuiz);
router.delete('/:id', authorizeRoles(USER_ROLES.TEACHER), deleteQuiz);

export default router;
