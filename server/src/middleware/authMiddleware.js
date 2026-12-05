import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { USER_ROLES } from '../config/constants.js';
import User from '../models/User.js';
import School from '../models/School.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function extractToken(req) {
  if (req.cookies && req.cookies[env.cookieName]) {
    return req.cookies[env.cookieName];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired session token.');
  }

  const user = await User.findById(decoded.userId).select('-password');
  if (!user) {
    throw new ApiError(401, 'Account no longer exists.');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact your administrator.');
  }

  if (user.role !== USER_ROLES.ADMIN) {
    const school = await School.findById(user.schoolId);
    if (!school || !school.isActive) {
      throw new ApiError(403, 'Your school account is currently inactive. Contact platform support.');
    }
    req.school = school;
  }

  req.user = user;
  next();
});

export function requirePasswordChanged(req, _res, next) {
  if (req.user && req.user.mustChangePassword) {
    throw new ApiError(403, 'You must change your temporary password before continuing.');
  }
  next();
}
