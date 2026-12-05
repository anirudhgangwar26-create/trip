import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createAnnouncement,
  deleteAnnouncement,
  listAnnouncements,
  updateAnnouncement,
} from '../controllers/announcementController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createAnnouncementSchema,
  updateAnnouncementSchema,
} from '../validators/announcementValidator.js';

const router = Router();

router.use(authenticate, requirePasswordChanged, enforceTenant);

router.get('/', listAnnouncements);
router.post(
  '/',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SCHOOL_ADMIN, USER_ROLES.TEACHER),
  validate(createAnnouncementSchema),
  createAnnouncement
);
router.put(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SCHOOL_ADMIN, USER_ROLES.TEACHER),
  validate(updateAnnouncementSchema),
  updateAnnouncement
);
router.delete(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SCHOOL_ADMIN, USER_ROLES.TEACHER),
  deleteAnnouncement
);

export default router;
