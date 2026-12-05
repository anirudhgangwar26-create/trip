import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT, USER_ROLES } from '../config/constants.js';
import Class from '../models/Class.js';
import Department from '../models/Department.js';
import Division from '../models/Division.js';
import User from '../models/User.js';
import Year from '../models/Year.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listClasses = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));

  const filter = { schoolId: req.schoolId };
  if (req.query.departmentId) filter.departmentId = req.query.departmentId;
  if (req.query.yearId) filter.yearId = req.query.yearId;
  if (req.query.search) {
    filter.className = { $regex: req.query.search.trim(), $options: 'i' };
  }
  if (req.user.role === USER_ROLES.TEACHER && req.query.mine === 'true') {
    filter.teacherIds = req.user._id;
  }

  const [classes, total] = await Promise.all([
    Class.find(filter)
      .populate('departmentId', 'name code')
      .populate('yearId', 'name order')
      .populate('divisionId', 'name')
      .populate('teacherIds', 'name email employeeId')
      .sort({ academicYear: -1, className: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Class.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, classes, 'Classes fetched successfully', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const createClass = asyncHandler(async (req, res) => {
  const { className, semester, academicYear, departmentId, yearId, divisionId, teacherIds } =
    req.body;

  const [department, year, division] = await Promise.all([
    Department.findOne({ _id: departmentId, schoolId: req.schoolId }),
    Year.findOne({ _id: yearId, departmentId, schoolId: req.schoolId }),
    Division.findOne({ _id: divisionId, yearId, schoolId: req.schoolId }),
  ]);

  if (!department || !year || !division) {
    throw new ApiError(400, 'Invalid Department / Year / Division hierarchy for this school.');
  }

  if (teacherIds && teacherIds.length > 0) {
    const validTeachers = await User.countDocuments({
      _id: { $in: teacherIds },
      schoolId: req.schoolId,
      role: USER_ROLES.TEACHER,
    });
    if (validTeachers !== teacherIds.length) {
      throw new ApiError(400, 'One or more teacherIds do not belong to your school.');
    }
  }

  const newClass = await Class.create({
    className,
    semester,
    division: req.body.division || division.name,
    academicYear,
    departmentId: department._id,
    yearId: year._id,
    divisionId: division._id,
    teacherIds: teacherIds || [],
    schoolId: req.schoolId,
  });

  const populated = await Class.findById(newClass._id)
    .populate('departmentId', 'name code')
    .populate('yearId', 'name order')
    .populate('divisionId', 'name')
    .populate('teacherIds', 'name email employeeId');

  res.status(201).json(new ApiResponse(201, populated, 'Class created successfully'));
});

export const updateClass = asyncHandler(async (req, res) => {
  const updated = await Class.findOneAndUpdate(
    { _id: req.params.id, schoolId: req.schoolId },
    req.body,
    { new: true, runValidators: true }
  )
    .populate('departmentId', 'name code')
    .populate('yearId', 'name order')
    .populate('divisionId', 'name')
    .populate('teacherIds', 'name email employeeId');

  if (!updated) {
    throw new ApiError(404, 'Class not found.');
  }
  res.status(200).json(new ApiResponse(200, updated, 'Class updated successfully'));
});

export const assignClassTeachers = asyncHandler(async (req, res) => {
  const { teacherIds } = req.body;
  if (teacherIds.length > 0) {
    const count = await User.countDocuments({
      _id: { $in: teacherIds },
      schoolId: req.schoolId,
      role: USER_ROLES.TEACHER,
    });
    if (count !== teacherIds.length) {
      throw new ApiError(400, 'Invalid teacherIds for your school.');
    }
  }

  const updated = await Class.findOneAndUpdate(
    { _id: req.params.id, schoolId: req.schoolId },
    { teacherIds },
    { new: true }
  ).populate('teacherIds', 'name email employeeId');

  if (!updated) {
    throw new ApiError(404, 'Class not found.');
  }
  res.status(200).json(new ApiResponse(200, updated, 'Class teachers updated successfully'));
});

export const deleteClass = asyncHandler(async (req, res) => {
  const hasStudents = await User.exists({
    classId: req.params.id,
    schoolId: req.schoolId,
    role: USER_ROLES.STUDENT,
  });
  if (hasStudents) {
    throw new ApiError(400, 'Cannot delete a class that still has enrolled students.');
  }

  const deleted = await Class.findOneAndDelete({ _id: req.params.id, schoolId: req.schoolId });
  if (!deleted) {
    throw new ApiError(404, 'Class not found.');
  }
  res.status(200).json(new ApiResponse(200, null, 'Class deleted successfully'));
});
