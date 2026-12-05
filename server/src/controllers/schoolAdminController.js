import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT, USER_ROLES } from '../config/constants.js';
import School from '../models/School.js';
import User from '../models/User.js';
import { logAudit } from '../services/auditService.js';
import { createTemporaryPassword, hashPassword } from '../services/passwordService.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listSchoolAdmins = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));
  const search = (req.query.search || '').trim();

  const filter = { role: USER_ROLES.SCHOOL_ADMIN };
  if (req.query.schoolId) {
    filter.schoolId = req.query.schoolId;
  }
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { employeeId: { $regex: search, $options: 'i' } },
    ];
  }

  const [admins, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .populate('schoolId', 'name code isActive')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, admins, 'School admins fetched successfully', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const createSchoolAdmin = asyncHandler(async (req, res) => {
  const { name, email, schoolId, employeeId, department, temporaryPassword } = req.body;

  const school = await School.findById(schoolId);
  if (!school) {
    throw new ApiError(404, 'Target school not found.');
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'A user with this email already exists.');
  }

  const plainTempPassword = createTemporaryPassword(temporaryPassword);
  const passwordHash = await hashPassword(plainTempPassword);

  const schoolAdmin = await User.create({
    name,
    email: email.toLowerCase(),
    password: passwordHash,
    role: USER_ROLES.SCHOOL_ADMIN,
    schoolId: school._id,
    employeeId: employeeId || null,
    department: department || 'Administration',
    mustChangePassword: true,
    createdBy: req.user._id,
    isActive: true,
  });

  await logAudit({
    userId: req.user._id,
    action: 'CREATE',
    entity: 'SchoolAdmin',
    entityId: schoolAdmin._id,
    schoolId: school._id,
    details: { email: schoolAdmin.email },
    req,
  });

  const safeAdmin = await User.findById(schoolAdmin._id)
    .select('-password')
    .populate('schoolId', 'name code isActive');

  res.status(201).json(
    new ApiResponse(
      201,
      {
        user: safeAdmin,
        temporaryPassword: plainTempPassword,
      },
      'School admin created. Share the temporary password securely.'
    )
  );
});

export const updateSchoolAdmin = asyncHandler(async (req, res) => {
  const schoolAdmin = await User.findOneAndUpdate(
    { _id: req.params.id, role: USER_ROLES.SCHOOL_ADMIN },
    req.body,
    { new: true, runValidators: true }
  )
    .select('-password')
    .populate('schoolId', 'name code isActive');

  if (!schoolAdmin) {
    throw new ApiError(404, 'School admin not found.');
  }

  await logAudit({
    userId: req.user._id,
    action: 'UPDATE',
    entity: 'SchoolAdmin',
    entityId: schoolAdmin._id,
    schoolId: schoolAdmin.schoolId?._id || schoolAdmin.schoolId,
    details: req.body,
    req,
  });

  res.status(200).json(new ApiResponse(200, schoolAdmin, 'School admin updated successfully'));
});

export const resetSchoolAdminPassword = asyncHandler(async (req, res) => {
  const schoolAdmin = await User.findOne({
    _id: req.params.id,
    role: USER_ROLES.SCHOOL_ADMIN,
  });

  if (!schoolAdmin) {
    throw new ApiError(404, 'School admin not found.');
  }

  const plainTempPassword = createTemporaryPassword(req.body.temporaryPassword);
  schoolAdmin.password = await hashPassword(plainTempPassword);
  schoolAdmin.mustChangePassword = true;
  await schoolAdmin.save();

  await logAudit({
    userId: req.user._id,
    action: 'RESET_PASSWORD',
    entity: 'SchoolAdmin',
    entityId: schoolAdmin._id,
    schoolId: schoolAdmin.schoolId,
    req,
  });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        userId: schoolAdmin._id,
        email: schoolAdmin.email,
        temporaryPassword: plainTempPassword,
      },
      'Temporary password generated for school admin.'
    )
  );
});
