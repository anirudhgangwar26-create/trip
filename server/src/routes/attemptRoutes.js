import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  autoSaveAttempt,
  getMyAttempts,
  getStudentAttemptResult,
  startQuizAttempt,
  submitQuizAttempt,
} from '../controllers/attemptController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  saveAttemptSchema,
  startAttemptSchema,
  submitAttemptSchema,
} from '../validators/attemptValidator.js';

const router = Router();

router.use(
  authenticate,
  requirePasswordChanged,
  authorizeRoles(USER_ROLES.STUDENT),
  enforceTenant
);

router.get('/my', getMyAttempts);
router.post('/start', validate(startAttemptSchema), startQuizAttempt);
router.put('/:id/save', validate(saveAttemptSchema), autoSaveAttempt);
router.post('/:id/submit', validate(submitAttemptSchema), submitQuizAttempt);
router.get('/:id/result', getStudentAttemptResult);

export default router;
