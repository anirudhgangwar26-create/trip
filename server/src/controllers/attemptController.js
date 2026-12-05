import Attempt from '../models/Attempt.js';
import {
  getAttemptResultForStudent,
  saveAttemptResponses,
  startOrResumeAttempt,
  submitAttempt,
} from '../services/attemptService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const startQuizAttempt = asyncHandler(async (req, res) => {
  const payload = await startOrResumeAttempt({
    student: req.user,
    quizId: req.body.quizId,
  });
  res.status(200).json(new ApiResponse(200, payload, 'Quiz attempt ready'));
});

export const autoSaveAttempt = asyncHandler(async (req, res) => {
  const result = await saveAttemptResponses({
    student: req.user,
    attemptId: req.params.id,
    responses: req.body.responses,
  });
  res.status(200).json(new ApiResponse(200, result, 'Responses saved'));
});

export const submitQuizAttempt = asyncHandler(async (req, res) => {
  const { attempt, result } = await submitAttempt({
    student: req.user,
    attemptId: req.params.id,
    responses: req.body.responses,
  });
  res.status(200).json(
    new ApiResponse(
      200,
      {
        attemptId: attempt._id,
        resultId: result._id,
        status: attempt.status,
      },
      'Quiz submitted and evaluated'
    )
  );
});

export const getMyAttempts = asyncHandler(async (req, res) => {
  const filter = { studentId: req.user._id, schoolId: req.schoolId };
  if (req.query.quizId) filter.quizId = req.query.quizId;

  const attempts = await Attempt.find(filter)
    .select('-questionSnapshots -responses.isCorrect -responses.marksAwarded')
    .populate({
      path: 'quizId',
      select: 'title duration totalMarks subjectId showResults',
      populate: { path: 'subjectId', select: 'subjectName subjectCode' },
    })
    .sort({ startedAt: -1 });

  res.status(200).json(new ApiResponse(200, attempts, 'Attempt history fetched'));
});

export const getStudentAttemptResult = asyncHandler(async (req, res) => {
  const data = await getAttemptResultForStudent({
    student: req.user,
    attemptId: req.params.id,
  });
  res.status(200).json(new ApiResponse(200, data, 'Result fetched successfully'));
});
