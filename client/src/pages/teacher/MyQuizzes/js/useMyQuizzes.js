import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../../../../hooks/useDebounce';
import { usePagination } from '../../../../hooks/usePagination';
import { useToast } from '../../../../hooks/useToast';
import { ROUTE_PATHS } from '../../../../routes/routePaths';
import { quizService } from '../../../../services/quizService';

export function useMyQuizzes() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const toast = useToast();
  const { page, limit, setPage, resetPage } = usePagination(1, 10);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const query = useQuery({
    queryKey: ['teacher-quizzes', page, limit, debouncedSearch, statusFilter],
    queryFn: () => {
      const params = { page, limit };
      if (debouncedSearch) params.search = debouncedSearch;
      if (statusFilter) params.status = statusFilter;
      return quizService.list(params);
    },
  });

  const publishMutation = useMutation({
    mutationFn: (id) => quizService.publish(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-quizzes'] });
      toast.success('Quiz published and students notified');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Unable to publish quiz');
    },
  });

  const closeMutation = useMutation({
    mutationFn: (id) => quizService.close(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-quizzes'] });
      toast.success('Quiz closed');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Unable to close quiz');
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: (id) => quizService.duplicate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-quizzes'] });
      toast.success('Quiz duplicated as draft');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Unable to duplicate quiz');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => quizService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-quizzes'] });
      toast.success('Quiz deleted');
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Cannot delete quiz');
    },
  });

  return {
    quizzes: query.data?.data || [],
    meta: query.data?.meta || { page: 1, totalPages: 1 },
    isLoading: query.isLoading,
    search,
    setSearch: (v) => {
      setSearch(v);
      resetPage();
    },
    statusFilter,
    setStatusFilter: (e) => {
      setStatusFilter(e.target.value);
      resetPage();
    },
    setPage,
    goEdit: (id) => navigate(`${ROUTE_PATHS.TEACHER_QUIZ_BUILDER}?edit=${id}`),
    goResults: (id) => navigate(`${ROUTE_PATHS.TEACHER_RESULTS}?quizId=${id}`),
    publishQuiz: (id) => publishMutation.mutate(id),
    closeQuiz: (id) => closeMutation.mutate(id),
    duplicateQuiz: (id) => duplicateMutation.mutate(id),
    deleteTarget,
    setDeleteTarget,
    confirmDelete: () => deleteTarget && deleteMutation.mutate(deleteTarget._id),
    isDeleting: deleteMutation.isPending,
  };
}
