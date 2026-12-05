import mongoose from 'mongoose';
import { USER_ROLES } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Enforces strict multi-tenant isolation using the authenticated user's schoolId.
 * Non-platform-admin roles can never read or write documents belonging to another school.
 */
export function enforceTenant(req, _res, next) {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required.'));
  }

  if (req.user.role === USER_ROLES.ADMIN) {
    const requestedSchoolId = req.query.schoolId || null;
    if (requestedSchoolId && !mongoose.isValidObjectId(requestedSchoolId)) {
      return next(new ApiError(400, 'Invalid schoolId filter.'));
    }
    req.schoolId = requestedSchoolId;
    return next();
  }

  if (!req.user.schoolId) {
    return next(new ApiError(403, 'Tenant scope missing from user account.'));
  }

  const userSchoolId = String(req.user.schoolId);

  if (req.body && req.body.schoolId && String(req.body.schoolId) !== userSchoolId) {
    return next(new ApiError(403, 'Cross-school access is forbidden.'));
  }
  if (req.query && req.query.schoolId && String(req.query.schoolId) !== userSchoolId) {
    return next(new ApiError(403, 'Cross-school query is forbidden.'));
  }

  req.schoolId = req.user.schoolId;
  return next();
}
