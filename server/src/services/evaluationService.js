import Attempt from '../models/Attempt.js';
import Quiz from '../models/Quiz.js';
import Result from '../models/Result.js';
import { ATTEMPT_STATUS, NOTIFICATION_TYPES } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { calculateGrade } from './gradeService.js';
import { createNotification } from './notificationService.js';

export async function evaluateAttempt({ attemptId, submittedAt = new Date() }) {
  const attempt = await Attempt.findById(attemptId);
  if (!attempt) {
    throw new ApiError(404, 'Attempt not found.');
  }

  const existingResult = await Result.findOne({ attemptId: attempt._id });
  if (attempt.status === ATTEMPT_STATUS.EVALUATED && existingResult) {
    return { attempt, result: existingResult };
  }

  const quiz = await Quiz.findById(attempt.quizId);
  if (!quiz) {
    throw new ApiError(404, 'Associated quiz not found.');
  }

  // Build snapshot lookup map to ensure historical accuracy even if questions are edited later
  const snapshotMap = new Map();
  for (const snap of attempt.questionSnapshots) {
    snapshotMap.set(String(snap.questionId), snap);
  }

  const responseMap = new Map();
  for (const resp of attempt.responses) {
    responseMap.set(String(resp.questionId), resp);
  }

  let totalMarks = 0;
  let obtainedMarks = 0;
  let correctAnswers = 0;
  let wrongAnswers = 0;
  let unanswered = 0;

  const evaluatedResponses = attempt.questionSnapshots.map((snap) => {
    const qId = String(snap.questionId);
    const existingResp = responseMap.get(qId);
    const selectedOptionId = existingResp?.selectedOptionId || null;
    const markedForReview = Boolean(existingResp?.markedForReview);

    totalMarks += Number(snap.marks) || 0;

    if (!selectedOptionId) {
      unanswered += 1;
      return {
        questionId: snap.questionId,
        selectedOptionId: null,
        isCorrect: false,
        marksAwarded: 0,
        markedForReview,
      };
    }

    const matchedOption = snap.options.find(
      (opt) => String(opt.optionId) === String(selectedOptionId)
    );

    if (matchedOption && matchedOption.isCorrect) {
      correctAnswers += 1;
      const marksAwarded = Number(snap.marks) || 0;
      obtainedMarks += marksAwarded;
      return {
        questionId: snap.questionId,
        selectedOptionId,
        isCorrect: true,
        marksAwarded,
        markedForReview,
      };
    }

    wrongAnswers += 1;
    const penalty = quiz.negativeMarking ? -Math.abs(Number(quiz.negativeMarkValue) || 0) : 0;
    obtainedMarks += penalty;

    return {
      questionId: snap.questionId,
      selectedOptionId,
      isCorrect: false,
      marksAwarded: penalty,
      markedForReview,
    };
  });

  const roundedObtained = Math.round(obtainedMarks * 100) / 100;
  const safeTotal = totalMarks > 0 ? totalMarks : quiz.totalMarks || 0;
  const rawPercentage = safeTotal > 0 ? (roundedObtained / safeTotal) * 100 : 0;
  const clampedPercentage = Math.max(0, Math.round(rawPercentage * 100) / 100);
  const grade = calculateGrade(clampedPercentage);

  const effectiveEndMs = Math.min(
    new Date(submittedAt).getTime(),
    new Date(attempt.startedAt).getTime() + quiz.duration * 60 * 1000,
    new Date(quiz.endTime).getTime()
  );
  const timeTakenSeconds = Math.max(
    0,
    Math.floor((effectiveEndMs - new Date(attempt.startedAt).getTime()) / 1000)
  );

  attempt.responses = evaluatedResponses;
  attempt.submittedAt = new Date(submittedAt);
  attempt.timeTaken = timeTakenSeconds;
  attempt.status = ATTEMPT_STATUS.EVALUATED;
  await attempt.save();

  const result = await Result.findOneAndUpdate(
    { attemptId: attempt._id },
    {
      $setOnInsert: {
        attemptId: attempt._id,
        studentId: attempt.studentId,
        quizId: attempt.quizId,
        schoolId: attempt.schoolId,
        totalMarks: safeTotal,
        obtainedMarks: roundedObtained,
        percentage: clampedPercentage,
        correctAnswers,
        wrongAnswers,
        unanswered,
        grade,
        evaluatedAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  await createNotification({
    userId: attempt.studentId,
    schoolId: attempt.schoolId,
    title: `Result Ready: ${quiz.title}`,
    message: quiz.showResults
      ? `You scored ${roundedObtained}/${safeTotal} (${clampedPercentage}%, Grade ${grade}).`
      : `Your attempt for "${quiz.title}" has been recorded.`,
    type: NOTIFICATION_TYPES.RESULT,
    relatedQuizId: quiz._id,
  });

  return { attempt, result };
}
