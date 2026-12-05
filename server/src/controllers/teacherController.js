import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT, USER_ROLES } from '../config/constants.js';
import Class from '../models/Class.js';
import Subject from '../models/Subject.js';
import User from '../models/User.js';
import { logAudit } from '../services/auditService.js';
import { importTeachersFromCsv } from '../services/csvImportService.js';
import { createTemporaryPassword, hashPassword } from '../services/passwordService.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listTeachers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));
  const search = (req.query.search || '').trim();

  const filter = { schoolId: req.schoolId, role: USER_ROLES.TEACHER };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { employeeId: { $regex: search, $options: 'i' } },
    ];
  }
  if (req.query.isActive === 'true' || req.query.isActive === 'false') {
    filter.isActive = req.query.isActive === 'true';
  }

  const [teachers, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .populate('departmentIds', 'name code')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  const teacherIds = teachers.map((t) => t._id);
  const [classes, subjects] = await Promise.all([
    Class.find({ schoolId: req.schoolId, teacherIds: { $in: teacherIds } }).select(
      'className division teacherIds'
    ),
    Subject.find({ schoolId: req.schoolId, teacherIds: { $in: teacherIds } }).select(
      'subjectName subjectCode teacherIds'
    ),
  ]);

  const items = teachers.map((teacher) => {
    const tid = String(teacher._id);
    return {
      ...teacher.toObject(),
      assignedClasses: classes.filter((c) => c.teacherIds.some((id) => String(id) === tid)),
      assignedSubjects: subjects.filter((s) => s.teacherIds.some((id) => String(id) === tid)),
    };
  });

  res.status(200).json(
    new ApiResponse(200, items, 'Teachers fetched successfully', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const createTeacher = asyncHandler(async (req, res) => {
  const { name, email, employeeId, department, departmentIds, classIds, subjectIds, temporaryPassword } =
    req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'A user with this email already exists.');
  }

  const plainTempPassword = createTemporaryPassword(temporaryPassword);
  const passwordHash = await hashPassword(plainTempPassword);

  const teacher = await User.create({
    name,
    email: email.toLowerCase(),
    password: passwordHash,
    role: USER_ROLES.TEACHER,
    employeeId: employeeId || null,
    department: department || '',
    departmentIds: departmentIds || [],
    schoolId: req.schoolId,
    mustChangePassword: true,
    createdBy: req.user._id,
    isActive: true,
  });

  if (classIds && classIds.length > 0) {
    await Class.updateMany(
      { _id: { $in: classIds }, schoolId: req.schoolId },
      { $addToSet: { teacherIds: teacher._id } }
    );
  }
  if (subjectIds && subjectIds.length > 0) {
    await Subject.updateMany(
      { _id: { $in: subjectIds }, schoolId: req.schoolId },
      { $addToSet: { teacherIds: teacher._id } }
    );
  }

  await logAudit({
    userId: req.user._id,
    action: 'CREATE',
    entity: 'Teacher',
    entityId: teacher._id,
    schoolId: req.schoolId,
    details: { email: teacher.email },
    req,
  });

  const safeTeacher = await User.findById(teacher._id)
    .select('-password')
    .populate('departmentIds', 'name code');

  res.status(201).json(
    new ApiResponse(
      201,
      { user: safeTeacher, temporaryPassword: plainTempPassword },
      'Teacher created successfully'
    )
  );
});

export const updateTeacher = asyncHandler(async (req, res) => {
  const { classIds, subjectIds, ...userUpdates } = req.body;

  const teacher = await User.findOneAndUpdate(
    { _id: req.params.id, schoolId: req.schoolId, role: USER_ROLES.TEACHER },
    userUpdates,
    { new: true, runValidators: true }
  )
    .select('-password')
    .populate('departmentIds', 'name code');

  if (!teacher) {
    throw new ApiError(404, 'Teacher not found in your school.');
  }

  if (Array.isArray(classIds)) {
    await Class.updateMany({ schoolId: req.schoolId }, { $pull: { teacherIds: teacher._id } });
    if (classIds.length > 0) {
      await Class.updateMany(
        { _id: { $in: classIds }, schoolId: req.schoolId },
        { $addToSet: { teacherIds: teacher._id } }
      );
    }
  }

  if (Array.isArray(subjectIds)) {
    await Subject.updateMany({ schoolId: req.schoolId }, { $pull: { teacherIds: teacher._id } });
    if (subjectIds.length > 0) {
      await Subject.updateMany(
        { _id: { $in: subjectIds }, schoolId: req.schoolId },
        { $addToSet: { teacherIds: teacher._id } }
      );
    }
  }

  res.status(200).json(new ApiResponse(200, teacher, 'Teacher updated successfully'));
});

export const resetTeacherPassword = asyncHandler(async (req, res) => {
  const teacher = await User.findOne({
    _id: req.params.id,
    schoolId: req.schoolId,
    role: USER_ROLES.TEACHER,
  });
  if (!teacher) {
    throw new ApiError(404, 'Teacher not found in your school.');
  }

  const plainTempPassword = createTemporaryPassword(req.body?.temporaryPassword);
  teacher.password = await hashPassword(plainTempPassword);
  teacher.mustChangePassword = true;
  await teacher.save();

  await logAudit({
    userId: req.user._id,
    action: 'RESET_PASSWORD',
    entity: 'Teacher',
    entityId: teacher._id,
    schoolId: req.schoolId,
    req,
  });

  res.status(200).json(
    new ApiResponse(
      200,
      { userId: teacher._id, email: teacher.email, temporaryPassword: plainTempPassword },
      'Teacher password reset successfully'
    )
  );
});

export const importTeachersCsv = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a CSV file.');
  }

  const report = await importTeachersFromCsv({
    csvBuffer: req.file.buffer,
    schoolId: req.schoolId,
    createdBy: req.user._id,
  });

  await logAudit({
    userId: req.user._id,
    action: 'BULK_IMPORT',
    entity: 'Teacher',
    schoolId: req.schoolId,
    details: { importedCount: report.importedCount, errorCount: report.errorCount },
    req,
  });

  res.status(200).json(new ApiResponse(200, report, 'Teacher CSV import processed'));
});

export const downloadTeacherCsvTemplate = asyncHandler(async (_req, res) => {
  const csv = 'name,email,employeeId,department\n"Prof. Ananya Rao","ananya.rao@school.edu","EMP-201","Computer Science"\n';
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="teachers_template.csv"');
  res.status(200).send(csv);
});
