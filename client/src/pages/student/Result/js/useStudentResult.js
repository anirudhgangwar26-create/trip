import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useToast } from '../../../../hooks/useToast';
import { attemptService } from '../../../../services/attemptService';
import { extractApiError } from '../../../../utils/apiError';

export function useStudentResult() {
  const { attemptId } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadResult = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage('');
      const res = await attemptService.getResult(attemptId);
      setData(res.data || null);
    } catch (error) {
      const msg = extractApiError(error, 'Failed to load quiz result.');
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }, [attemptId, toast]);

  useEffect(() => {
    loadResult();
  }, [loadResult]);

  return {
    data,
    isLoading,
    errorMessage,
    reload: loadResult,
  };
}
