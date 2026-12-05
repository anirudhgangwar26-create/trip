import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createSchoolAdmin,
  listSchoolAdmins,
  resetSchoolAdminPassword,
  updateSchoolAdmin,
} from '../controllers/schoolAdminController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createSchoolAdminSchema,
  resetSchoolAdminPasswordSchema,
  updateSchoolAdminSchema,
} from '../validators/schoolAdminValidator.js';

const router = Router();

router.use(authenticate, requirePasswordChanged, authorizeRoles(USER_ROLES.ADMIN));

router.get('/', listSchoolAdmins);
router.post('/', validate(createSchoolAdminSchema), createSchoolAdmin);
router.put('/:id', validate(updateSchoolAdminSchema), updateSchoolAdmin);
router.post(
  '/:id/reset-password',
  validate(resetSchoolAdminPasswordSchema),
  resetSchoolAdminPassword
);

export default router;
