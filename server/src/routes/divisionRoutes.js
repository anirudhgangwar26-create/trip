import { Router } from 'express';
import { USER_ROLES } from '../config/constants.js';
import {
  createDivision,
  deleteDivision,
  listDivisions,
  updateDivision,
} from '../controllers/divisionController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { enforceTenant } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createDivisionSchema, updateDivisionSchema } from '../validators/divisionValidator.js';

const router = Router();

router.use(authenticate, requirePasswordChanged, enforceTenant);

router.get('/', authorizeRoles(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.TEACHER), listDivisions);
router.post(
  '/',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  validate(createDivisionSchema),
  createDivision
);
router.put(
  '/:id',
  authorizeRoles(USER_ROLES.SCHOOL_ADMIN),
  validate(updateDivisionSchema),
  updateDivision
);
router.delete('/:id', authorizeRoles(USER_ROLES.SCHOOL_ADMIN), deleteDivision);

export default router;
