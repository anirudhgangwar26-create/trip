import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useToast } from '../../../../hooks/useToast';
import { attemptService } from '../../../../services/attemptService';
import { feedbackService } from '../../../../services/feedbackService';
import { extractApiError } from '../../../../utils/apiError';

export function useStudentFeedback() {
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [attemptedQuizzes, setAttemptedQuizzes] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [quizId, setQuizId] = useState(searchParams.get('quizId') || '');
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [attRes, fbRes] = await Promise.all([
        attemptService.listMy(),
        feedbackService.list({ limit: 50 }),
      ]);

      const quizMap = new Map();
      for (const att of attRes.data || []) {
        if (att.quizId?._id && !quizMap.has(att.quizId._id)) {
          quizMap.set(att.quizId._id, att.quizId);
        }
      }
      const uniqueQuizzes = Array.from(quizMap.values());
      setAttemptedQuizzes(uniqueQuizzes);
      setFeedbackList(fbRes.data || []);

      if (!quizId && uniqueQuizzes.length > 0) {
        setQuizId(uniqueQuizzes[0]._id);
      }
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to load feedback workspace.'));
    } finally {
      setIsLoading(false);
    }
  }, [quizId, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Pre-fill existing feedback if the student already reviewed the selected quiz
  useEffect(() => {
    if (!quizId) return;
    const existing = feedbackList.find((fb) => fb.quizId?._id === quizId);
    if (existing) {
      setRating(existing.rating);
      setComments(existing.comments || '');
    } else {
      setRating(5);
      setComments('');
    }
  }, [quizId, feedbackList]);

  const quizOptions = useMemo(
    () =>
      attemptedQuizzes.map((q) => ({
        value: q._id,
        label: q.subjectId?.subjectCode ? `${q.title} (${q.subjectId.subjectCode})` : q.title,
      })),
    [attemptedQuizzes]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!quizId) {
      toast.error('Please select a quiz you have attempted.');
      return;
    }

    try {
      setIsSubmitting(true);
      await feedbackService.submit({
        quizId,
        rating: Number(rating),
        comments: comments.trim(),
      });
      toast.success('Feedback submitted successfully!');
      await loadData();
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to submit feedback.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    quizOptions,
    feedbackList,
    isLoading,
    isSubmitting,
    quizId,
    setQuizId,
    rating,
    setRating,
    comments,
    setComments,
    handleSubmit,
  };
}
