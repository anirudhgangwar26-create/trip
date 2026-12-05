import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { usePagination } from '../../../../hooks/usePagination';
import { feedbackService } from '../../../../services/feedbackService';
import { quizService } from '../../../../services/quizService';

export function useTeacherFeedback() {
  const { page, limit, setPage, resetPage } = usePagination(1, 12);
  const [quizId, setQuizId] = useState('');

  const quizzesQuery = useQuery({
    queryKey: ['teacher-feedback-quizzes'],
    queryFn: async () => (await quizService.list({ limit: 100 })).data || [],
  });

  const feedbackQuery = useQuery({
    queryKey: ['teacher-feedback-list', page, limit, quizId],
    queryFn: () => {
      const params = { page, limit };
      if (quizId) params.quizId = quizId;
      return feedbackService.list(params);
    },
  });

  return {
    feedbackItems: feedbackQuery.data?.data || [],
    meta: feedbackQuery.data?.meta || { page: 1, totalPages: 1 },
    isLoading: feedbackQuery.isLoading,
    quizzes: quizzesQuery.data || [],
    quizId,
    setQuizId: (e) => {
      setQuizId(e.target.value);
      resetPage();
    },
    setPage,
  };
}
