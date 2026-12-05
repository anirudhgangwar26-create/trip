import { useCallback, useEffect, useMemo, useState } from 'react';
import { useToast } from '../../../../hooks/useToast';
import { quizService } from '../../../../services/quizService';
import { extractApiError } from '../../../../utils/apiError';

export function useStudentQuizList() {
  const toast = useToast();
  const [quizzes, setQuizzes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('');

  const loadQuizzes = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await quizService.list({ limit: 100 });
      setQuizzes(res.data || []);
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to load quizzes.'));
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadQuizzes();
  }, [loadQuizzes]);

  const subjectOptions = useMemo(() => {
    const map = new Map();
    for (const q of quizzes) {
      if (q.subjectId?._id) {
        map.set(q.subjectId._id, `${q.subjectId.subjectCode || ''} — ${q.subjectId.subjectName}`);
      }
    }
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [quizzes]);

  const filteredQuizzes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return quizzes.filter((q) => {
      if (stateFilter !== 'all' && q.availabilityState !== stateFilter) return false;
      if (subjectFilter && q.subjectId?._id !== subjectFilter) return false;
      if (
        query &&
        !q.title?.toLowerCase().includes(query) &&
        !q.description?.toLowerCase().includes(query) &&
        !q.subjectId?.subjectName?.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [quizzes, search, stateFilter, subjectFilter]);

  return {
    quizzes: filteredQuizzes,
    isLoading,
    search,
    setSearch,
    stateFilter,
    setStateFilter,
    subjectFilter,
    setSubjectFilter,
    subjectOptions,
    reload: loadQuizzes,
  };
}
