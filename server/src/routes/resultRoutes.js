import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  exportQuizResultsCsv,
  getMyResults,
  getQuizResultsAndAnalytics,
} from '../controllers/resultController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';

const router = Router();

router.use(authenticate, requirePasswordChanged, enforceTenant);

router.get('/my', authorizeRoles(USER_ROLES.STUDENT), getMyResults);
router.get(
  '/quiz/:quizId',
  authorizeRoles(USER_ROLES.TEACHER, USER_ROLES.SCHOOL_ADMIN),
  getQuizResultsAndAnalytics
);
router.get(
  '/quiz/:quizId/export',
  authorizeRoles(USER_ROLES.TEACHER, USER_ROLES.SCHOOL_ADMIN),
  exportQuizResultsCsv
);

export default router;
