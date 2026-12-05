import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createFaq,
  deleteFaq,
  listAllFaqs,
  listPublicFaqs,
  updateFaq,
} from '../controllers/faqController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createFaqSchema, updateFaqSchema } from '../validators/faqValidator.js';

const router = Router();

router.get('/public', listPublicFaqs);

router.use(authenticate, requirePasswordChanged, authorizeRoles(USER_ROLES.ADMIN));
router.get('/', listAllFaqs);
router.post('/', validate(createFaqSchema), createFaq);
router.put('/:id', validate(updateFaqSchema), updateFaq);
router.delete('/:id', deleteFaq);

export default router;
