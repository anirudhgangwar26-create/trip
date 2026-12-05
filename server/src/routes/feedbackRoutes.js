import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import { listFeedback, submitFeedback } from '../controllers/feedbackController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createFeedbackSchema } from '../validators/feedbackValidator.js';

const router = Router();

router.use(authenticate, requirePasswordChanged, enforceTenant);

router.get('/', listFeedback);
router.post(
  '/',
  authorizeRoles(USER_ROLES.STUDENT),
  validate(createFeedbackSchema),
  submitFeedback
);

export default router;
