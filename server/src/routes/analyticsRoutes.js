import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  adminGlobalSearch,
  getAdminDashboardStats,
  getSchoolAdminDashboardStats,
  getSchoolReports,
  getStudentDashboardStats,
  getTeacherDashboardStats,
} from '../controllers/analyticsController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';

const router = Router();

router.use(authenticate, requirePasswordChanged);

router.get('/admin/overview', authorizeRoles(USER_ROLES.ADMIN), getAdminDashboardStats);
router.get('/admin/search', authorizeRoles(USER_ROLES.ADMIN), adminGlobalSearch);

router.get(
  '/school-admin/overview',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  enforceTenant,
  getSchoolAdminDashboardStats
);
router.get(
  '/school-admin/reports',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  enforceTenant,
  getSchoolReports
);

router.get(
  '/teacher/overview',
  authorizeRoles(USER_ROLES.TEACHER),
  enforceTenant,
  getTeacherDashboardStats
);

router.get(
  '/student/overview',
  authorizeRoles(USER_ROLES.STUDENT),
  enforceTenant,
  getStudentDashboardStats
);

export default router;
