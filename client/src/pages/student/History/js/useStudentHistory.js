import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../../../../hooks/useToast';
import { attemptService } from '../../../../services/attemptService';
import { resultService } from '../../../../services/resultService';
import { extractApiError } from '../../../../utils/apiError';

export function useStudentHistory() {
  const toast = useToast();
  const [results, setResults] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    try {
      setIsLoading(true);
      const [resList, attList] = await Promise.all([
        resultService.listMy({ page, limit: 10 }),
        attemptService.listMy(),
      ]);
      setResults(resList.data || []);
      setMeta(resList.meta || { page: 1, totalPages: 1, total: 0 });
      setAttempts(attList.data || []);
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to load attempt history.'));
    } finally {
      setIsLoading(false);
    }
  }, [page, toast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return {
    results,
    attempts,
    meta,
    page,
    setPage,
    isLoading,
    reload: loadHistory,
  };
}
