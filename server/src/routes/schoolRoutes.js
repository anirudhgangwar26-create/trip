import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createSchool,
  getMySchoolProfile,
  getSchoolById,
  listSchools,
  toggleSchoolStatus,
  updateMySchoolProfile,
  updateSchool,
} from '../controllers/schoolController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createSchoolSchema,
  schoolIdParamSchema,
  updateSchoolSchema,
} from '../validators/schoolValidator.js';

const router = Router();

router.use(authenticate, requirePasswordChanged);

// School Admin self-profile routes
router.get(
  '/my-school',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  enforceTenant,
  getMySchoolProfile
);
router.put(
  '/my-school',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  enforceTenant,
  updateMySchoolProfile
);

// Platform Admin routes
router.get('/', authorizeRoles(USER_ROLES.ADMIN), listSchools);
router.post('/', authorizeRoles(USER_ROLES.ADMIN), validate(createSchoolSchema), createSchool);
router.get('/:id', authorizeRoles(USER_ROLES.ADMIN), validate(schoolIdParamSchema), getSchoolById);
router.put('/:id', authorizeRoles(USER_ROLES.ADMIN), validate(updateSchoolSchema), updateSchool);
router.patch(
  '/:id/toggle-status',
  authorizeRoles(USER_ROLES.ADMIN),
  validate(schoolIdParamSchema),
  toggleSchoolStatus
);

export default router;
