import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT, USER_ROLES } from '../config/constants.js';
import Attempt from '../models/Attempt.js';
import Quiz from '../models/Quiz.js';
import Result from '../models/Result.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMyResults = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));

  const filter = { studentId: req.user._id, schoolId: req.schoolId };

  const [results, total] = await Promise.all([
    Result.find(filter)
      .populate({
        path: 'quizId',
        select: 'title totalMarks duration showResults subjectId',
        populate: { path: 'subjectId', select: 'subjectName subjectCode' },
      })
      .populate('attemptId', 'attemptNumber timeTaken submittedAt')
      .sort({ evaluatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Result.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, results, 'Student results fetched', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const getQuizResultsAndAnalytics = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.quizId, schoolId: req.schoolId }).populate(
    'subjectId',
    'subjectName subjectCode'
  );
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  if (req.user.role === USER_ROLES.TEACHER && String(quiz.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only view analytics for your own quizzes.');
  }

  const results = await Result.find({ quizId: quiz._id, schoolId: req.schoolId })
    .populate({
      path: 'studentId',
      select: 'name email rollNumber classId',
      populate: { path: 'classId', select: 'className division' },
    })
    .populate('attemptId', 'attemptNumber timeTaken submittedAt')
    .sort({ obtainedMarks: -1, evaluatedAt: 1 });

  const scores = results.map((r) => r.obtainedMarks);
  const percentages = results.map((r) => r.percentage);
  const count = results.length;

  const summary = {
    totalAttempts: count,
    averageMarks: count > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / count) * 100) / 100 : 0,
    averagePercentage:
      count > 0 ? Math.round((percentages.reduce((a, b) => a + b, 0) / count) * 100) / 100 : 0,
    highestMarks: count > 0 ? Math.max(...scores) : 0,
    lowestMarks: count > 0 ? Math.min(...scores) : 0,
  };

  // Compute question-wise accuracy from evaluated attempts
  const evaluatedAttempts = await Attempt.find({
    quizId: quiz._id,
    schoolId: req.schoolId,
    status: 'evaluated',
  }).select('responses questionSnapshots');

  const questionStatsMap = new Map();
  for (const att of evaluatedAttempts) {
    const snapMap = new Map(att.questionSnapshots.map((s) => [String(s.questionId), s]));
    for (const resp of att.responses) {
      const qId = String(resp.questionId);
      if (!questionStatsMap.has(qId)) {
        const snap = snapMap.get(qId);
        questionStatsMap.set(qId, {
          questionId: qId,
          questionText: snap?.questionText || 'Question',
          marks: snap?.marks || 0,
          totalAnswered: 0,
          correctCount: 0,
          wrongCount: 0,
          unansweredCount: 0,
        });
      }
      const stat = questionStatsMap.get(qId);
      if (!resp.selectedOptionId) {
        stat.unansweredCount += 1;
      } else {
        stat.totalAnswered += 1;
        if (resp.isCorrect) stat.correctCount += 1;
        else stat.wrongCount += 1;
      }
    }
  }

  const questionAccuracy = Array.from(questionStatsMap.values()).map((q) => {
    const total = q.totalAnswered + q.unansweredCount;
    return {
      ...q,
      accuracyPercent: total > 0 ? Math.round((q.correctCount / total) * 1000) / 10 : 0,
    };
  });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        quiz,
        summary,
        leaderboard: results.slice(0, 10),
        results,
        questionAccuracy,
      },
      'Quiz results and analytics fetched'
    )
  );
});

export const exportQuizResultsCsv = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.quizId, schoolId: req.schoolId });
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  const results = await Result.find({ quizId: quiz._id, schoolId: req.schoolId })
    .populate({
      path: 'studentId',
      select: 'name email rollNumber classId',
      populate: { path: 'classId', select: 'className division' },
    })
    .populate('attemptId', 'attemptNumber timeTaken submittedAt')
    .sort({ obtainedMarks: -1 });

  const header = 'Roll Number,Student Name,Email,Class,Attempt,Obtained Marks,Total Marks,Percentage,Grade,Correct,Wrong,Unanswered,Time Taken (s)\n';
  const rows = results.map((r) => {
    const st = r.studentId || {};
    const cls = st.classId ? `${st.classId.className} ${st.classId.division || ''}`.trim() : '';
    const att = r.attemptId || {};
    return [
      `"${st.rollNumber || ''}"`,
      `"${(st.name || '').replace(/"/g, '""')}"`,
      `"${st.email || ''}"`,
      `"${cls}"`,
      att.attemptNumber || 1,
      r.obtainedMarks,
      r.totalMarks,
      r.percentage,
      `"${r.grade}"`,
      r.correctAnswers,
      r.wrongAnswers,
      r.unanswered,
      att.timeTaken || 0,
    ].join(',');
  });

  const csv = header + rows.join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="quiz_${quiz._id}_results.csv"`);
  res.status(200).send(csv);
});
