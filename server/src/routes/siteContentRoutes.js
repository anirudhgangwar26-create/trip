import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createSiteContent,
  deleteSiteContent,
  getPublicLandingContent,
  listAllSiteContent,
  updateSiteContent,
} from '../controllers/siteContentController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createSiteContentSchema,
  updateSiteContentSchema,
} from '../validators/siteContentValidator.js';

const router = Router();

router.get('/public', getPublicLandingContent);

router.use(authenticate, requirePasswordChanged, authorizeRoles(USER_ROLES.ADMIN));
router.get('/', listAllSiteContent);
router.post('/', validate(createSiteContentSchema), createSiteContent);
router.put('/:id', validate(updateSiteContentSchema), updateSiteContent);
router.delete('/:id', deleteSiteContent);

export default router;
