import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT, USER_ROLES } from '../config/constants.js';
import School from '../models/School.js';
import User from '../models/User.js';
import { logAudit } from '../services/auditService.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listSchools = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));
  const search = (req.query.search || '').trim();
  const status = req.query.isActive;

  const filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
    ];
  }
  if (status === 'true' || status === 'false') {
    filter.isActive = status === 'true';
  }

  const [schools, total] = await Promise.all([
    School.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    School.countDocuments(filter),
  ]);

  // Attach user counts per school
  const schoolIds = schools.map((s) => s._id);
  const userCounts = await User.aggregate([
    { $match: { schoolId: { $in: schoolIds } } },
    { $group: { _id: { schoolId: '$schoolId', role: '$role' }, count: { $sum: 1 } } },
  ]);

  const countMap = new Map();
  for (const row of userCounts) {
    const key = String(row._id.schoolId);
    if (!countMap.has(key)) {
      countMap.set(key, { schoolAdmins: 0, teachers: 0, students: 0 });
    }
    const bucket = countMap.get(key);
    if (row._id.role === USER_ROLES.SCHOOL_ADMIN) bucket.schoolAdmins = row.count;
    if (row._id.role === USER_ROLES.TEACHER) bucket.teachers = row.count;
    if (row._id.role === USER_ROLES.STUDENT) bucket.students = row.count;
  }

  const items = schools.map((s) => ({
    ...s.toObject(),
    counts: countMap.get(String(s._id)) || { schoolAdmins: 0, teachers: 0, students: 0 },
  }));

  res.status(200).json(
    new ApiResponse(200, items, 'Schools fetched successfully', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const getSchoolById = asyncHandler(async (req, res) => {
  const school = await School.findById(req.params.id);
  if (!school) {
    throw new ApiError(404, 'School not found.');
  }
  res.status(200).json(new ApiResponse(200, school, 'School details'));
});

export const createSchool = asyncHandler(async (req, res) => {
  const existing = await School.findOne({ code: req.body.code.toUpperCase() });
  if (existing) {
    throw new ApiError(409, 'A school with this code already exists.');
  }

  const school = await School.create(req.body);

  await logAudit({
    userId: req.user._id,
    action: 'CREATE',
    entity: 'School',
    entityId: school._id,
    schoolId: school._id,
    details: { name: school.name, code: school.code },
    req,
  });

  res.status(201).json(new ApiResponse(201, school, 'School created successfully'));
});

export const updateSchool = asyncHandler(async (req, res) => {
  const school = await School.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!school) {
    throw new ApiError(404, 'School not found.');
  }

  await logAudit({
    userId: req.user._id,
    action: 'UPDATE',
    entity: 'School',
    entityId: school._id,
    schoolId: school._id,
    details: req.body,
    req,
  });

  res.status(200).json(new ApiResponse(200, school, 'School updated successfully'));
});

export const toggleSchoolStatus = asyncHandler(async (req, res) => {
  const school = await School.findById(req.params.id);
  if (!school) {
    throw new ApiError(404, 'School not found.');
  }

  school.isActive = !school.isActive;
  await school.save();

  await logAudit({
    userId: req.user._id,
    action: school.isActive ? 'ACTIVATE' : 'DEACTIVATE',
    entity: 'School',
    entityId: school._id,
    schoolId: school._id,
    req,
  });

  res.status(200).json(
    new ApiResponse(
      200,
      school,
      `School ${school.isActive ? 'activated' : 'deactivated'} successfully`
    )
  );
});

export const getMySchoolProfile = asyncHandler(async (req, res) => {
  const school = await School.findById(req.schoolId);
  if (!school) {
    throw new ApiError(404, 'School profile not found.');
  }
  res.status(200).json(new ApiResponse(200, school, 'School profile fetched'));
});

export const updateMySchoolProfile = asyncHandler(async (req, res) => {
  const allowedFields = {
    name: req.body.name,
    address: req.body.address,
    city: req.body.city,
    contactEmail: req.body.contactEmail,
    contactPhone: req.body.contactPhone,
    logoUrl: req.body.logoUrl,
  };
  Object.keys(allowedFields).forEach((k) => allowedFields[k] === undefined && delete allowedFields[k]);

  const school = await School.findByIdAndUpdate(req.schoolId, allowedFields, {
    new: true,
    runValidators: true,
  });
  if (!school) {
    throw new ApiError(404, 'School not found.');
  }

  await logAudit({
    userId: req.user._id,
    action: 'UPDATE',
    entity: 'School',
    entityId: school._id,
    schoolId: school._id,
    details: allowedFields,
    req,
  });

  res.status(200).json(new ApiResponse(200, school, 'School profile updated'));
});
