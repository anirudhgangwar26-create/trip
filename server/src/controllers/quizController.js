import {
  DEFAULT_PAGE_LIMIT,
  MAX_PAGE_LIMIT,
  NOTIFICATION_TYPES,
  QUIZ_STATUS,
  USER_ROLES,
} from '../config/constants.js';
import Attempt from '../models/Attempt.js';
import Class from '../models/Class.js';
import Option from '../models/Option.js';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';
import Subject from '../models/Subject.js';
import { logAudit } from '../services/auditService.js';
import { notifyStudentsInClasses } from '../services/notificationService.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function calculateQuizTotalMarks(questionIds, schoolId) {
  if (!questionIds || questionIds.length === 0) return 0;
  const questions = await Question.find({
    _id: { $in: questionIds },
    schoolId,
  }).select('marks');
  return questions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
}

export const listQuizzes = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));

  const filter = { schoolId: req.schoolId };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.subjectId) filter.subjectId = req.query.subjectId;
  if (req.query.search) {
    filter.title = { $regex: req.query.search.trim(), $options: 'i' };
  }

  if (req.user.role === USER_ROLES.TEACHER) {
    filter.createdBy = req.user._id;
  } else if (req.user.role === USER_ROLES.STUDENT) {
    if (!req.user.classId) {
      return res.status(200).json(new ApiResponse(200, [], 'No class assigned', { page, limit, total: 0, totalPages: 0 }));
    }
    filter.classIds = req.user.classId;
    filter.status = QUIZ_STATUS.PUBLISHED;
  }

  const [quizzes, total] = await Promise.all([
    Quiz.find(filter)
      .populate('subjectId', 'subjectName subjectCode')
      .populate('createdBy', 'name email')
      .populate('classIds', 'className semester division')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Quiz.countDocuments(filter),
  ]);

  let enriched = quizzes.map((q) => q.toObject());

  if (req.user.role === USER_ROLES.STUDENT) {
    const quizIds = quizzes.map((q) => q._id);
    const attempts = await Attempt.find({
      studentId: req.user._id,
      quizId: { $in: quizIds },
      schoolId: req.schoolId,
    }).select('quizId status attemptNumber');

    const now = new Date();
    enriched = quizzes.map((quiz) => {
      const qObj = quiz.toObject();
      // Never leak questionIds array internals unnecessarily; provide count only
      qObj.questionCount = qObj.questionIds.length;
      delete qObj.questionIds;

      const myAttempts = attempts.filter((a) => String(a.quizId) === String(quiz._id));
      const inProgress = myAttempts.find((a) => a.status === 'in_progress');
      const withinWindow = now >= new Date(quiz.startTime) && now <= new Date(quiz.endTime);
      const canStart =
        withinWindow && (Boolean(inProgress) || myAttempts.length < quiz.attemptLimit);

      return {
        ...qObj,
        attemptsUsed: myAttempts.length,
        attemptsRemaining: Math.max(0, quiz.attemptLimit - myAttempts.length),
        hasInProgressAttempt: Boolean(inProgress),
        availabilityState:
          now < new Date(quiz.startTime)
            ? 'upcoming'
            : now > new Date(quiz.endTime)
            ? 'expired'
            : 'active',
        canStart,
      };
    });
  } else {
    const quizIds = quizzes.map((q) => q._id);
    const attemptStats = await Attempt.aggregate([
      { $match: { quizId: { $in: quizIds }, schoolId: req.schoolId } },
      { $group: { _id: '$quizId', count: { $sum: 1 } } },
    ]);
    const statsMap = new Map(attemptStats.map((s) => [String(s._id), s.count]));
    enriched = enriched.map((q) => ({
      ...q,
      attemptCount: statsMap.get(String(q._id)) || 0,
    }));
  }

  res.status(200).json(
    new ApiResponse(200, enriched, 'Quizzes fetched successfully', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const getQuizById = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, schoolId: req.schoolId })
    .populate('subjectId', 'subjectName subjectCode')
    .populate('createdBy', 'name email')
    .populate('classIds', 'className semester division');

  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  if (req.user.role === USER_ROLES.STUDENT) {
    const assigned = quiz.classIds.some((c) => String(c._id) === String(req.user.classId));
    if (!assigned || quiz.status !== QUIZ_STATUS.PUBLISHED) {
      throw new ApiError(403, 'You do not have access to this quiz.');
    }

    const attempts = await Attempt.find({
      studentId: req.user._id,
      quizId: quiz._id,
      schoolId: req.schoolId,
    }).select('status attemptNumber');

    const obj = quiz.toObject();
    obj.questionCount = obj.questionIds.length;
    delete obj.questionIds;

    return res.status(200).json(
      new ApiResponse(200, {
        ...obj,
        attemptsUsed: attempts.length,
        attemptsRemaining: Math.max(0, quiz.attemptLimit - attempts.length),
      })
    );
  }

  const questions = await Question.find({
    _id: { $in: quiz.questionIds },
    schoolId: req.schoolId,
  });
  const options = await Option.find({
    questionId: { $in: quiz.questionIds },
  }).sort({ order: 1 });

  const optMap = new Map();
  for (const opt of options) {
    const key = String(opt.questionId);
    if (!optMap.has(key)) optMap.set(key, []);
    optMap.get(key).push(opt);
  }

  const attemptCount = await Attempt.countDocuments({
    quizId: quiz._id,
    schoolId: req.schoolId,
  });

  const qMap = new Map(questions.map((q) => [String(q._id), q]));
  const orderedQuestions = quiz.questionIds
    .map((id) => qMap.get(String(id)))
    .filter(Boolean)
    .map((q) => ({
      ...q.toObject(),
      options: optMap.get(String(q._id)) || [],
    }));

  return res.status(200).json(
    new ApiResponse(200, {
      ...quiz.toObject(),
      questions: orderedQuestions,
      attemptCount,
      isLockedForEdit: attemptCount > 0,
    })
  );
});

export const createQuiz = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.body.subjectId, schoolId: req.schoolId });
  if (!subject) {
    throw new ApiError(404, 'Subject not found in your school.');
  }

  const totalMarks = await calculateQuizTotalMarks(req.body.questionIds, req.schoolId);

  const quiz = await Quiz.create({
    ...req.body,
    totalMarks,
    createdBy: req.user._id,
    schoolId: req.schoolId,
    status: QUIZ_STATUS.DRAFT,
  });

  await logAudit({
    userId: req.user._id,
    action: 'CREATE',
    entity: 'Quiz',
    entityId: quiz._id,
    schoolId: req.schoolId,
    details: { title: quiz.title },
    req,
  });

  res.status(201).json(new ApiResponse(201, quiz, 'Quiz draft created successfully'));
});

export const updateQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  if (req.user.role === USER_ROLES.TEACHER && String(quiz.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only edit quizzes you created.');
  }

  const hasAttempts = await Attempt.exists({ quizId: quiz._id, schoolId: req.schoolId });
  if (hasAttempts) {
    throw new ApiError(
      400,
      'This quiz already has student attempts and is locked from structural edits.'
    );
  }

  Object.assign(quiz, req.body);
  if (Array.isArray(req.body.questionIds)) {
    quiz.totalMarks = await calculateQuizTotalMarks(req.body.questionIds, req.schoolId);
  }

  await quiz.save();
  res.status(200).json(new ApiResponse(200, quiz, 'Quiz updated successfully'));
});

export const assignQuizClasses = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }
  if (req.user.role === USER_ROLES.TEACHER && String(quiz.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only update your own quizzes.');
  }

  const validClasses = await Class.countDocuments({
    _id: { $in: req.body.classIds },
    schoolId: req.schoolId,
  });
  if (validClasses !== req.body.classIds.length) {
    throw new ApiError(400, 'One or more classes do not belong to your school.');
  }

  quiz.classIds = req.body.classIds;
  await quiz.save();

  res.status(200).json(new ApiResponse(200, quiz, 'Classes assigned to quiz'));
});

export const publishQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }
  if (req.user.role === USER_ROLES.TEACHER && String(quiz.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only publish your own quizzes.');
  }

  if (!quiz.questionIds || quiz.questionIds.length === 0) {
    throw new ApiError(400, 'Add at least one question before publishing.');
  }
  if (!quiz.classIds || quiz.classIds.length === 0) {
    throw new ApiError(400, 'Assign at least one class before publishing.');
  }

  quiz.totalMarks = await calculateQuizTotalMarks(quiz.questionIds, req.schoolId);
  quiz.status = QUIZ_STATUS.PUBLISHED;
  await quiz.save();

  await notifyStudentsInClasses({
    schoolId: req.schoolId,
    classIds: quiz.classIds,
    title: `New Quiz Published: ${quiz.title}`,
    message: `Available until ${new Date(quiz.endTime).toLocaleString()}. Duration: ${quiz.duration} mins.`,
    type: NOTIFICATION_TYPES.QUIZ,
    relatedQuizId: quiz._id,
  });

  await logAudit({
    userId: req.user._id,
    action: 'PUBLISH',
    entity: 'Quiz',
    entityId: quiz._id,
    schoolId: req.schoolId,
    req,
  });

  res.status(200).json(new ApiResponse(200, quiz, 'Quiz published and students notified'));
});

export const closeQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }
  if (req.user.role === USER_ROLES.TEACHER && String(quiz.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only close your own quizzes.');
  }

  quiz.status = QUIZ_STATUS.CLOSED;
  await quiz.save();

  res.status(200).json(new ApiResponse(200, quiz, 'Quiz closed successfully'));
});

export const duplicateQuiz = asyncHandler(async (req, res) => {
  const source = await Quiz.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!source) {
    throw new ApiError(404, 'Quiz not found.');
  }

  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const duplicate = await Quiz.create({
    title: `${source.title} (Copy)`,
    description: source.description,
    subjectId: source.subjectId,
    createdBy: req.user._id,
    classIds: source.classIds,
    questionIds: source.questionIds,
    totalMarks: source.totalMarks,
    duration: source.duration,
    attemptLimit: source.attemptLimit,
    negativeMarking: source.negativeMarking,
    negativeMarkValue: source.negativeMarkValue,
    startTime: source.endTime > now ? source.startTime : now,
    endTime: source.endTime > now ? source.endTime : nextWeek,
    status: QUIZ_STATUS.DRAFT,
    shuffleQuestions: source.shuffleQuestions,
    shuffleOptions: source.shuffleOptions,
    showResults: source.showResults,
    schoolId: req.schoolId,
  });

  res.status(201).json(new ApiResponse(201, duplicate, 'Quiz duplicated as draft'));
});

export const deleteQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }
  if (req.user.role === USER_ROLES.TEACHER && String(quiz.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only delete your own quizzes.');
  }

  const hasAttempts = await Attempt.exists({ quizId: quiz._id, schoolId: req.schoolId });
  if (hasAttempts) {
    throw new ApiError(400, 'Quizzes with student attempts cannot be deleted. Close the quiz instead.');
  }

  await quiz.deleteOne();
  res.status(200).json(new ApiResponse(200, null, 'Quiz deleted successfully'));
});
