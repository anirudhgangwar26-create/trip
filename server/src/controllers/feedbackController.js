import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT, USER_ROLES } from '../config/constants.js';
import Attempt from '../models/Attempt.js';
import Feedback from '../models/Feedback.js';
import Quiz from '../models/Quiz.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const submitFeedback = asyncHandler(async (req, res) => {
  const { quizId, rating, comments } = req.body;

  const hasAttempt = await Attempt.exists({
    studentId: req.user._id,
    quizId,
    schoolId: req.schoolId,
  });

  if (!hasAttempt) {
    throw new ApiError(400, 'You can only submit feedback for quizzes you have attempted.');
  }

  const feedback = await Feedback.findOneAndUpdate(
    { studentId: req.user._id, quizId },
    {
      studentId: req.user._id,
      quizId,
      schoolId: req.schoolId,
      rating,
      comments,
    },
    { upsert: true, new: true, runValidators: true }
  );

  res.status(201).json(new ApiResponse(201, feedback, 'Thank you for your feedback!'));
});

export const listFeedback = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));

  const filter = { schoolId: req.schoolId };

  if (req.user.role === USER_ROLES.STUDENT) {
    filter.studentId = req.user._id;
  } else if (req.user.role === USER_ROLES.TEACHER) {
    const teacherQuizzes = await Quiz.find({
      schoolId: req.schoolId,
      createdBy: req.user._id,
    }).select('_id');
    const teacherQuizIds = teacherQuizzes.map((q) => q._id);
    filter.quizId = req.query.quizId
      ? req.query.quizId
      : { $in: teacherQuizIds };

    if (
      req.query.quizId &&
      !teacherQuizIds.some((id) => String(id) === String(req.query.quizId))
    ) {
      throw new ApiError(403, 'You can only view feedback for your own quizzes.');
    }
  } else if (req.query.quizId) {
    filter.quizId = req.query.quizId;
  }

  const [items, total] = await Promise.all([
    Feedback.find(filter)
      .populate('studentId', 'name rollNumber')
      .populate('quizId', 'title')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Feedback.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, items, 'Feedback fetched successfully', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});
