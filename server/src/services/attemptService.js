import Attempt from '../models/Attempt.js';
import Option from '../models/Option.js';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';
import Result from '../models/Result.js';
import { ATTEMPT_STATUS, AUTO_SUBMIT_GRACE_MS } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { evaluateAttempt } from './evaluationService.js';
import { computeRemainingSeconds, validateQuizStartEligibility } from './quizAvailabilityService.js';

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Strips isCorrect and explanation before sending questions to a student
 * during an active in_progress attempt.
 */
function sanitizeAttemptPayload(attempt, quiz) {
  const responseLookup = new Map(
    attempt.responses.map((r) => [String(r.questionId), r])
  );

  const questions = attempt.questionSnapshots.map((snap, index) => {
    const saved = responseLookup.get(String(snap.questionId));
    return {
      index: index + 1,
      questionId: snap.questionId,
      questionText: snap.questionText,
      questionType: snap.questionType,
      marks: snap.marks,
      selectedOptionId: saved?.selectedOptionId || null,
      markedForReview: Boolean(saved?.markedForReview),
      options: snap.options.map((opt) => ({
        optionId: opt.optionId,
        optionText: opt.optionText,
        order: opt.order,
      })),
    };
  });

  return {
    attemptId: attempt._id,
    quizId: quiz._id,
    quizTitle: quiz.title,
    subjectId: quiz.subjectId,
    attemptNumber: attempt.attemptNumber,
    startedAt: attempt.startedAt,
    durationMinutes: quiz.duration,
    remainingSeconds: computeRemainingSeconds(quiz, attempt.startedAt),
    negativeMarking: quiz.negativeMarking,
    negativeMarkValue: quiz.negativeMarkValue,
    questions,
  };
}

export async function startOrResumeAttempt({ student, quizId }) {
  const eligibility = await validateQuizStartEligibility({ student, quizId });
  const { quiz, inProgressAttempt, totalAttemptsCount, canStartNew } = eligibility;

  if (inProgressAttempt) {
    const remaining = computeRemainingSeconds(quiz, inProgressAttempt.startedAt);
    if (remaining > 0) {
      return {
        resumed: true,
        autoSubmitted: false,
        attempt: sanitizeAttemptPayload(inProgressAttempt, quiz),
      };
    }

    // Expired in-progress attempt: auto-evaluate before deciding if a new attempt is allowed
    await evaluateAttempt({ attemptId: inProgressAttempt._id });
    if (totalAttemptsCount >= quiz.attemptLimit) {
      throw new ApiError(
        400,
        'Your previous attempt timed out and you have reached the maximum attempt limit.'
      );
    }
  } else if (!canStartNew) {
    throw new ApiError(400, `Attempt limit (${quiz.attemptLimit}) reached for this quiz.`);
  }

  const questions = await Question.find({
    _id: { $in: quiz.questionIds },
    schoolId: student.schoolId,
  });

  if (questions.length === 0) {
    throw new ApiError(400, 'Quiz questions could not be loaded.');
  }

  const options = await Option.find({
    questionId: { $in: questions.map((q) => q._id) },
  }).sort({ order: 1 });

  const optionsByQuestion = new Map();
  for (const opt of options) {
    const key = String(opt.questionId);
    if (!optionsByQuestion.has(key)) {
      optionsByQuestion.set(key, []);
    }
    optionsByQuestion.get(key).push({
      optionId: opt._id,
      optionText: opt.optionText,
      isCorrect: opt.isCorrect,
      order: opt.order,
    });
  }

  // Preserve quiz.questionIds ordering unless shuffleQuestions is enabled
  const questionMap = new Map(questions.map((q) => [String(q._id), q]));
  let orderedQuestions = quiz.questionIds
    .map((id) => questionMap.get(String(id)))
    .filter(Boolean);

  if (quiz.shuffleQuestions) {
    orderedQuestions = shuffleArray(orderedQuestions);
  }

  const questionSnapshots = orderedQuestions.map((q) => {
    let qOptions = optionsByQuestion.get(String(q._id)) || [];
    if (quiz.shuffleOptions) {
      qOptions = shuffleArray(qOptions).map((opt, idx) => ({
        ...opt,
        order: idx + 1,
      }));
    }
    return {
      questionId: q._id,
      questionText: q.questionText,
      questionType: q.questionType,
      marks: q.marks,
      explanation: q.explanation || '',
      options: qOptions,
    };
  });

  const initialResponses = questionSnapshots.map((snap) => ({
    questionId: snap.questionId,
    selectedOptionId: null,
    isCorrect: false,
    marksAwarded: 0,
    markedForReview: false,
  }));

  const attemptNumber = totalAttemptsCount + 1;
  let attempt;
  try {
    attempt = await Attempt.create({
      studentId: student._id,
      quizId: quiz._id,
      schoolId: student.schoolId,
      attemptNumber,
      startedAt: new Date(),
      status: ATTEMPT_STATUS.IN_PROGRESS,
      responses: initialResponses,
      questionSnapshots,
    });
  } catch (error) {
    if (error?.code === 11000) {
      const concurrentAttempt = await Attempt.findOne({
        studentId: student._id,
        quizId: quiz._id,
        schoolId: student.schoolId,
        status: ATTEMPT_STATUS.IN_PROGRESS,
      });
      if (concurrentAttempt) {
        return {
          resumed: false,
          autoSubmitted: false,
          attempt: sanitizeAttemptPayload(concurrentAttempt, quiz),
        };
      }
    }
    throw error;
  }

  return {
    resumed: false,
    autoSubmitted: false,
    attempt: sanitizeAttemptPayload(attempt, quiz),
  };
}

export async function saveAttemptResponses({ student, attemptId, responses }) {
  const attempt = await Attempt.findOne({
    _id: attemptId,
    studentId: student._id,
    schoolId: student.schoolId,
  });

  if (!attempt) {
    throw new ApiError(404, 'Attempt not found.');
  }

  if (attempt.status !== ATTEMPT_STATUS.IN_PROGRESS) {
    throw new ApiError(400, 'This attempt has already been submitted.');
  }

  const quiz = await Quiz.findById(attempt.quizId);
  if (!quiz) {
    throw new ApiError(404, 'Associated quiz not found.');
  }

  const nowMs = Date.now();
  const durationDeadlineMs = new Date(attempt.startedAt).getTime() + quiz.duration * 60 * 1000;
  const windowDeadlineMs = new Date(quiz.endTime).getTime();
  const hardDeadlineMs = Math.min(durationDeadlineMs, windowDeadlineMs) + AUTO_SUBMIT_GRACE_MS;

  const incomingMap = new Map(responses.map((r) => [String(r.questionId), r]));
  const snapshotMap = new Map(attempt.questionSnapshots.map((s) => [String(s.questionId), s]));

  attempt.responses = attempt.responses.map((existing) => {
    const qId = String(existing.questionId);
    const incoming = incomingMap.get(qId);
    if (!incoming) {
      return existing;
    }

    const snap = snapshotMap.get(qId);
    let validOptionId = existing.selectedOptionId;
    if (incoming.selectedOptionId === null) {
      validOptionId = null;
    } else if (incoming.selectedOptionId && snap) {
      const optionExists = snap.options.some(
        (opt) => String(opt.optionId) === String(incoming.selectedOptionId)
      );
      if (optionExists) {
        validOptionId = incoming.selectedOptionId;
      }
    }

    return {
      questionId: existing.questionId,
      selectedOptionId: validOptionId,
      isCorrect: false,
      marksAwarded: 0,
      markedForReview:
        typeof incoming.markedForReview === 'boolean'
          ? incoming.markedForReview
          : existing.markedForReview,
    };
  });

  await attempt.save();

  if (nowMs > hardDeadlineMs) {
    const evaluated = await evaluateAttempt({ attemptId: attempt._id });
    return {
      autoSubmitted: true,
      remainingSeconds: 0,
      resultId: evaluated.result._id,
    };
  }

  return {
    autoSubmitted: false,
    remainingSeconds: computeRemainingSeconds(quiz, attempt.startedAt),
    savedAt: new Date(),
  };
}

export async function submitAttempt({ student, attemptId, responses = [] }) {
  const attempt = await Attempt.findOne({
    _id: attemptId,
    studentId: student._id,
    schoolId: student.schoolId,
  });

  if (!attempt) {
    throw new ApiError(404, 'Attempt not found.');
  }

  if (attempt.status === ATTEMPT_STATUS.EVALUATED) {
    const existingResult = await Result.findOne({ attemptId: attempt._id });
    return { attempt, result: existingResult };
  }

  if (responses.length > 0) {
    const incomingMap = new Map(responses.map((r) => [String(r.questionId), r]));
    const snapshotMap = new Map(attempt.questionSnapshots.map((s) => [String(s.questionId), s]));

    attempt.responses = attempt.responses.map((existing) => {
      const qId = String(existing.questionId);
      const incoming = incomingMap.get(qId);
      if (!incoming) {
        return existing;
      }
      const snap = snapshotMap.get(qId);
      let validOptionId = existing.selectedOptionId;
      if (incoming.selectedOptionId === null) {
        validOptionId = null;
      } else if (incoming.selectedOptionId && snap) {
        const optionExists = snap.options.some(
          (opt) => String(opt.optionId) === String(incoming.selectedOptionId)
        );
        if (optionExists) {
          validOptionId = incoming.selectedOptionId;
        }
      }
      return {
        questionId: existing.questionId,
        selectedOptionId: validOptionId,
        isCorrect: false,
        marksAwarded: 0,
        markedForReview:
          typeof incoming.markedForReview === 'boolean'
            ? incoming.markedForReview
            : existing.markedForReview,
      };
    });

    attempt.status = ATTEMPT_STATUS.SUBMITTED;
    await attempt.save();
  }

  return evaluateAttempt({ attemptId: attempt._id });
}

export async function getAttemptResultForStudent({ student, attemptId }) {
  const attempt = await Attempt.findOne({
    _id: attemptId,
    studentId: student._id,
    schoolId: student.schoolId,
  });

  if (!attempt) {
    throw new ApiError(404, 'Attempt not found.');
  }

  const result = await Result.findOne({ attemptId: attempt._id }).populate({
    path: 'quizId',
    select: 'title description totalMarks duration showResults negativeMarking negativeMarkValue subjectId',
    populate: { path: 'subjectId', select: 'subjectName subjectCode' },
  });

  if (!result) {
    throw new ApiError(404, 'Result has not been generated yet.');
  }

  const quiz = result.quizId;
  const responseMap = new Map(attempt.responses.map((r) => [String(r.questionId), r]));

  const review = quiz.showResults
    ? attempt.questionSnapshots.map((snap, idx) => {
        const resp = responseMap.get(String(snap.questionId));
        return {
          index: idx + 1,
          questionId: snap.questionId,
          questionText: snap.questionText,
          questionType: snap.questionType,
          marks: snap.marks,
          explanation: snap.explanation,
          selectedOptionId: resp?.selectedOptionId || null,
          isCorrect: Boolean(resp?.isCorrect),
          marksAwarded: resp?.marksAwarded ?? 0,
          options: snap.options.map((opt) => ({
            optionId: opt.optionId,
            optionText: opt.optionText,
            isCorrect: opt.isCorrect,
            order: opt.order,
          })),
        };
      })
    : [];

  return {
    result,
    attempt: {
      _id: attempt._id,
      attemptNumber: attempt.attemptNumber,
      startedAt: attempt.startedAt,
      submittedAt: attempt.submittedAt,
      timeTaken: attempt.timeTaken,
    },
    showResults: quiz.showResults,
    review,
  };
}
