import Quiz from '../models/Quiz.js';
import Attempt from '../models/Attempt.js';
import { ATTEMPT_STATUS, QUIZ_STATUS } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';

export function computeRemainingSeconds(quiz, attemptStartedAt, now = new Date()) {
  const durationDeadlineMs = new Date(attemptStartedAt).getTime() + quiz.duration * 60 * 1000;
  const windowDeadlineMs = new Date(quiz.endTime).getTime();
  const effectiveDeadlineMs = Math.min(durationDeadlineMs, windowDeadlineMs);
  return Math.max(0, Math.floor((effectiveDeadlineMs - now.getTime()) / 1000));
}

export async function validateQuizStartEligibility({ student, quizId }) {
  const quiz = await Quiz.findOne({
    _id: quizId,
    schoolId: student.schoolId,
  });

  if (!quiz) {
    throw new ApiError(404, 'Quiz not found in your school.');
  }

  if (quiz.status !== QUIZ_STATUS.PUBLISHED) {
    throw new ApiError(400, 'This quiz is not currently published.');
  }

  const assignedClassIds = quiz.classIds.map((id) => String(id));
  if (!student.classId || !assignedClassIds.includes(String(student.classId))) {
    throw new ApiError(403, 'This quiz is not assigned to your class.');
  }

  if (!quiz.questionIds || quiz.questionIds.length === 0) {
    throw new ApiError(400, 'This quiz has no questions configured.');
  }

  const now = new Date();
  if (now < new Date(quiz.startTime)) {
    throw new ApiError(400, 'This quiz has not started yet.');
  }
  if (now > new Date(quiz.endTime)) {
    throw new ApiError(400, 'The submission window for this quiz has closed.');
  }

  const attempts = await Attempt.find({
    studentId: student._id,
    quizId: quiz._id,
    schoolId: student.schoolId,
  }).sort({ attemptNumber: -1 });

  const inProgressAttempt = attempts.find((a) => a.status === ATTEMPT_STATUS.IN_PROGRESS) || null;
  const completedCount = attempts.filter((a) => a.status !== ATTEMPT_STATUS.IN_PROGRESS).length;

  return {
    quiz,
    inProgressAttempt,
    totalAttemptsCount: attempts.length,
    completedCount,
    canStartNew: attempts.length < quiz.attemptLimit,
  };
}
