import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../../../hooks/useToast';
import { ROUTE_PATHS } from '../../../../routes/routePaths';
import { attemptService } from '../../../../services/attemptService';
import { extractApiError } from '../../../../utils/apiError';

const inFlightStarts = new Map();

function startOrShareAttemptRequest(quizId) {
  if (!inFlightStarts.has(quizId)) {
    const reqPromise = attemptService.start(quizId).finally(() => {
      inFlightStarts.delete(quizId);
    });
    inFlightStarts.set(quizId, reqPromise);
  }
  return inFlightStarts.get(quizId);
}

export function useQuizPlayer() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedMap, setMarkedMap] = useState({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [saveState, setSaveState] = useState('idle'); // idle | saving | saved | error
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);
  const [tabWarnings, setTabWarnings] = useState(0);

  const answersRef = useRef(answers);
  const markedRef = useRef(markedMap);
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    markedRef.current = markedMap;
  }, [markedMap]);

  const buildResponsesPayload = useCallback(
    (questions = attempt?.questions || []) =>
      questions.map((q) => ({
        questionId: q.questionId,
        selectedOptionId: answersRef.current[q.questionId] ?? null,
        markedForReview: Boolean(markedRef.current[q.questionId]),
      })),
    [attempt]
  );

  useEffect(() => {
    let cancelled = false;
    async function initAttempt() {
      try {
        setIsLoading(true);
        setLoadError('');
        const res = await startOrShareAttemptRequest(quizId);
        if (cancelled) return;

        const payload = res.data || {};
        const att = payload.attempt;
        if (!att) {
          setLoadError('Unable to initialize quiz attempt.');
          return;
        }

        const initialAnswers = {};
        const initialMarked = {};
        for (const q of att.questions || []) {
          initialAnswers[q.questionId] = q.selectedOptionId || null;
          initialMarked[q.questionId] = Boolean(q.markedForReview);
        }

        setAttempt(att);
        setAnswers(initialAnswers);
        setMarkedMap(initialMarked);
        setRemainingSeconds(att.remainingSeconds ?? att.durationMinutes * 60);
        if (payload.resumed) {
          toast.info('Resumed your in-progress attempt.');
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(extractApiError(error, 'Unable to start this quiz.'));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    initAttempt();
    return () => {
      cancelled = true;
    };
  }, [quizId, toast]);

  const submitNow = useCallback(
    async (isAuto = false) => {
      if (!attempt?.attemptId || hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;
      setIsSubmitting(true);
      try {
        const responses = buildResponsesPayload(attempt.questions);
        await attemptService.submit(attempt.attemptId, responses);
        if (isAuto) {
          toast.warning('Time expired! Your quiz has been automatically submitted.');
        } else {
          toast.success('Quiz submitted successfully!');
        }
        navigate(`/student/result/${attempt.attemptId}`, { replace: true });
      } catch (error) {
        hasSubmittedRef.current = false;
        toast.error(extractApiError(error, 'Failed to submit quiz. Please try again.'));
      } finally {
        setIsSubmitting(false);
        setSubmitConfirmOpen(false);
      }
    },
    [attempt, buildResponsesPayload, navigate, toast]
  );

  // 1-second timer countdown + auto-submit at 0
  useEffect(() => {
    if (!attempt || isLoading || hasSubmittedRef.current) return undefined;

    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          submitNow(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [attempt, isLoading, submitNow]);

  // Auto-save every 15 seconds
  const saveProgress = useCallback(async () => {
    if (!attempt?.attemptId || hasSubmittedRef.current) return;
    try {
      setSaveState('saving');
      const res = await attemptService.autoSave(
        attempt.attemptId,
        buildResponsesPayload(attempt.questions)
      );
      const data = res.data || {};
      if (data.autoSubmitted) {
        hasSubmittedRef.current = true;
        toast.warning('Time expired! Your attempt was automatically evaluated.');
        navigate(`/student/result/${attempt.attemptId}`, { replace: true });
        return;
      }
      if (typeof data.remainingSeconds === 'number') {
        setRemainingSeconds(data.remainingSeconds);
      }
      setSaveState('saved');
      setLastSavedAt(new Date());
    } catch {
      setSaveState('error');
    }
  }, [attempt, buildResponsesPayload, navigate, toast]);

  useEffect(() => {
    if (!attempt?.attemptId || isLoading) return undefined;
    const interval = window.setInterval(() => {
      saveProgress();
    }, 15000);
    return () => window.clearInterval(interval);
  }, [attempt?.attemptId, isLoading, saveProgress]);

  // Tab-switch detection warning
  useEffect(() => {
    if (!attempt?.attemptId) return undefined;
    const handleVisibility = () => {
      if (document.hidden && !hasSubmittedRef.current) {
        setTabWarnings((prev) => prev + 1);
        toast.warning('Tab switch detected. Please stay inside the quiz window.');
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [attempt?.attemptId, toast]);

  const questions = attempt?.questions || [];
  const currentQuestion = questions[currentIndex] || null;

  const selectOption = (questionId, optionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const clearResponse = (questionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: null }));
  };

  const toggleMarkForReview = (questionId) => {
    setMarkedMap((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const summary = useMemo(() => {
    let answered = 0;
    let marked = 0;
    for (const q of questions) {
      if (answers[q.questionId]) answered += 1;
      if (markedMap[q.questionId]) marked += 1;
    }
    return {
      total: questions.length,
      answered,
      unanswered: Math.max(0, questions.length - answered),
      marked,
    };
  }, [questions, answers, markedMap]);

  const exitToQuizzes = () => navigate(ROUTE_PATHS.STUDENT_QUIZZES);

  return {
    isLoading,
    loadError,
    attempt,
    questions,
    currentIndex,
    setCurrentIndex,
    currentQuestion,
    answers,
    markedMap,
    remainingSeconds,
    saveState,
    lastSavedAt,
    isSubmitting,
    submitConfirmOpen,
    setSubmitConfirmOpen,
    tabWarnings,
    summary,
    selectOption,
    clearResponse,
    toggleMarkForReview,
    saveProgress,
    submitNow,
    exitToQuizzes,
  };
}
