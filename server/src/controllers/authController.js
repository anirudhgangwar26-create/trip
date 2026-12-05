import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { USER_ROLES } from '../config/constants.js';
import School from '../models/School.js';
import User from '../models/User.js';
import { logAudit } from '../services/auditService.js';
import { comparePassword, hashPassword } from '../services/passwordService.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function signAccessToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      schoolId: user.schoolId || null,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function setAuthCookie(res, token) {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isValidPassword = await comparePassword(password, user.password);
  if (!isValidPassword) {
    await logAudit({
      userId: user._id,
      action: 'LOGIN_FAILED',
      entity: 'User',
      entityId: user._id,
      schoolId: user.schoolId,
      details: { email },
      req,
    });
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account is deactivated. Please contact your administrator.');
  }

  let school = null;
  if (user.role !== USER_ROLES.ADMIN) {
    school = await School.findById(user.schoolId);
    if (!school || !school.isActive) {
      throw new ApiError(403, 'Your school is currently deactivated. Contact platform support.');
    }
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signAccessToken(user);
  setAuthCookie(res, token);

  await logAudit({
    userId: user._id,
    action: 'LOGIN',
    entity: 'User',
    entityId: user._id,
    schoolId: user.schoolId,
    req,
  });

  const safeUser = await User.findById(user._id)
    .select('-password')
    .populate('schoolId', 'name code logoUrl isActive')
    .populate('classId', 'className semester division academicYear');

  res.status(200).json(
    new ApiResponse(
      200,
      {
        user: safeUser,
        token,
      },
      'Logged in successfully'
    )
  );
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
  });

  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password')
    .populate('schoolId', 'name code logoUrl isActive city contactEmail')
    .populate('classId', 'className semester division academicYear');

  res.status(200).json(new ApiResponse(200, { user }, 'Current user profile'));
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const matches = await comparePassword(currentPassword, user.password);
  if (!matches) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must be different from your current password.');
  }

  user.password = await hashPassword(newPassword);
  user.mustChangePassword = false;
  await user.save();

  await logAudit({
    userId: user._id,
    action: 'CHANGE_PASSWORD',
    entity: 'User',
    entityId: user._id,
    schoolId: user.schoolId,
    req,
  });

  res.status(200).json(new ApiResponse(200, { mustChangePassword: false }, 'Password updated successfully'));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name) updates.name = req.body.name;
  if (req.body.department !== undefined) updates.department = req.body.department;

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  })
    .select('-password')
    .populate('schoolId', 'name code logoUrl isActive')
    .populate('classId', 'className semester division academicYear');

  res.status(200).json(new ApiResponse(200, { user }, 'Profile updated successfully'));
});
