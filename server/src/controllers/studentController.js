import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT, USER_ROLES } from '../config/constants.js';
import Class from '../models/Class.js';
import User from '../models/User.js';
import { logAudit } from '../services/auditService.js';
import { importStudentsFromCsv } from '../services/csvImportService.js';
import { createTemporaryPassword, hashPassword } from '../services/passwordService.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listStudents = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));
  const search = (req.query.search || '').trim();

  const filter = { schoolId: req.schoolId, role: USER_ROLES.STUDENT };
  if (req.query.classId) {
    filter.classId = req.query.classId;
  }
  if (req.query.isActive === 'true' || req.query.isActive === 'false') {
    filter.isActive = req.query.isActive === 'true';
  }
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { rollNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const [students, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .populate('classId', 'className semester division academicYear')
      .sort({ rollNumber: 1, name: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, students, 'Students fetched successfully', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const createStudent = asyncHandler(async (req, res) => {
  const { name, email, rollNumber, classId, department, temporaryPassword } = req.body;

  const targetClass = await Class.findOne({ _id: classId, schoolId: req.schoolId });
  if (!targetClass) {
    throw new ApiError(404, 'Selected class not found in your school.');
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'A user with this email already exists.');
  }

  const plainTempPassword = createTemporaryPassword(temporaryPassword);
  const passwordHash = await hashPassword(plainTempPassword);

  const student = await User.create({
    name,
    email: email.toLowerCase(),
    password: passwordHash,
    role: USER_ROLES.STUDENT,
    rollNumber: rollNumber || null,
    classId: targetClass._id,
    department: department || targetClass.className,
    schoolId: req.schoolId,
    mustChangePassword: true,
    createdBy: req.user._id,
    isActive: true,
  });

  await logAudit({
    userId: req.user._id,
    action: 'CREATE',
    entity: 'Student',
    entityId: student._id,
    schoolId: req.schoolId,
    details: { email: student.email, classId: targetClass._id },
    req,
  });

  const safeStudent = await User.findById(student._id)
    .select('-password')
    .populate('classId', 'className semester division academicYear');

  res.status(201).json(
    new ApiResponse(
      201,
      { user: safeStudent, temporaryPassword: plainTempPassword },
      'Student created successfully'
    )
  );
});

export const updateStudent = asyncHandler(async (req, res) => {
  if (req.body.classId) {
    const validClass = await Class.findOne({ _id: req.body.classId, schoolId: req.schoolId });
    if (!validClass) {
      throw new ApiError(404, 'Selected class not found in your school.');
    }
  }

  const student = await User.findOneAndUpdate(
    { _id: req.params.id, schoolId: req.schoolId, role: USER_ROLES.STUDENT },
    req.body,
    { new: true, runValidators: true }
  )
    .select('-password')
    .populate('classId', 'className semester division academicYear');

  if (!student) {
    throw new ApiError(404, 'Student not found in your school.');
  }

  res.status(200).json(new ApiResponse(200, student, 'Student updated successfully'));
});

export const resetStudentPassword = asyncHandler(async (req, res) => {
  const student = await User.findOne({
    _id: req.params.id,
    schoolId: req.schoolId,
    role: USER_ROLES.STUDENT,
  });
  if (!student) {
    throw new ApiError(404, 'Student not found in your school.');
  }

  const plainTempPassword = createTemporaryPassword(req.body?.temporaryPassword);
  student.password = await hashPassword(plainTempPassword);
  student.mustChangePassword = true;
  await student.save();

  await logAudit({
    userId: req.user._id,
    action: 'RESET_PASSWORD',
    entity: 'Student',
    entityId: student._id,
    schoolId: req.schoolId,
    req,
  });

  res.status(200).json(
    new ApiResponse(
      200,
      { userId: student._id, email: student.email, temporaryPassword: plainTempPassword },
      'Student password reset successfully'
    )
  );
});

export const importStudentsCsv = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a CSV file.');
  }

  const report = await importStudentsFromCsv({
    csvBuffer: req.file.buffer,
    schoolId: req.schoolId,
    classId: req.body.classId,
    createdBy: req.user._id,
  });

  await logAudit({
    userId: req.user._id,
    action: 'BULK_IMPORT',
    entity: 'Student',
    schoolId: req.schoolId,
    details: { importedCount: report.importedCount, errorCount: report.errorCount },
    req,
  });

  res.status(200).json(new ApiResponse(200, report, 'Student CSV import processed'));
});

export const downloadStudentCsvTemplate = asyncHandler(async (_req, res) => {
  const csv = 'name,email,rollNumber\n"Riya Verma","riya.verma@student.edu","MCA2605"\n';
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="students_template.csv"');
  res.status(200).send(csv);
});
