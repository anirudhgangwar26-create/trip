import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT, USER_ROLES } from '../config/constants.js';
import Quiz from '../models/Quiz.js';
import Subject from '../models/Subject.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listSubjects = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));

  const filter = { schoolId: req.schoolId };
  if (req.query.departmentId) filter.departmentId = req.query.departmentId;
  if (req.query.yearId) filter.yearId = req.query.yearId;
  if (req.query.search) {
    const search = req.query.search.trim();
    filter.$or = [
      { subjectName: { $regex: search, $options: 'i' } },
      { subjectCode: { $regex: search, $options: 'i' } },
    ];
  }
  if (req.user.role === USER_ROLES.TEACHER && req.query.mine === 'true') {
    filter.teacherIds = req.user._id;
  }

  const [subjects, total] = await Promise.all([
    Subject.find(filter)
      .populate('departmentId', 'name code')
      .populate('yearId', 'name order')
      .populate('teacherIds', 'name email employeeId')
      .populate('classIds', 'className semester division')
      .sort({ subjectName: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Subject.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, subjects, 'Subjects fetched successfully', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const createSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.create({
    ...req.body,
    schoolId: req.schoolId,
  });

  const populated = await Subject.findById(subject._id)
    .populate('departmentId', 'name code')
    .populate('yearId', 'name order')
    .populate('teacherIds', 'name email')
    .populate('classIds', 'className division');

  res.status(201).json(new ApiResponse(201, populated, 'Subject created successfully'));
});

export const updateSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findOneAndUpdate(
    { _id: req.params.id, schoolId: req.schoolId },
    req.body,
    { new: true, runValidators: true }
  )
    .populate('departmentId', 'name code')
    .populate('yearId', 'name order')
    .populate('teacherIds', 'name email')
    .populate('classIds', 'className division');

  if (!subject) {
    throw new ApiError(404, 'Subject not found.');
  }
  res.status(200).json(new ApiResponse(200, subject, 'Subject updated successfully'));
});

export const deleteSubject = asyncHandler(async (req, res) => {
  const usedInQuiz = await Quiz.exists({ subjectId: req.params.id, schoolId: req.schoolId });
  if (usedInQuiz) {
    throw new ApiError(400, 'Cannot delete subject linked to existing quizzes.');
  }

  const deleted = await Subject.findOneAndDelete({ _id: req.params.id, schoolId: req.schoolId });
  if (!deleted) {
    throw new ApiError(404, 'Subject not found.');
  }
  res.status(200).json(new ApiResponse(200, null, 'Subject deleted successfully'));
});
