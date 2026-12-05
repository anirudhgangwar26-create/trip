import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useToast } from '../../../../hooks/useToast';
import { quizService } from '../../../../services/quizService';
import { resultService } from '../../../../services/resultService';
import { downloadBlobAsFile } from '../../../../utils/csvDownload';

export function useTeacherResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuizId = searchParams.get('quizId') || '';
  const [selectedQuizId, setSelectedQuizId] = useState(initialQuizId);
  const toast = useToast();

  const quizzesQuery = useQuery({
    queryKey: ['teacher-results-quizzes'],
    queryFn: async () => (await quizService.list({ limit: 100 })).data || [],
  });

  useEffect(() => {
    const list = quizzesQuery.data || [];
    if (!selectedQuizId && list.length > 0) {
      setSelectedQuizId(list[0]._id);
    }
  }, [quizzesQuery.data, selectedQuizId]);

  const analyticsQuery = useQuery({
    queryKey: ['teacher-quiz-analytics', selectedQuizId],
    queryFn: async () => (await resultService.getQuizResults(selectedQuizId)).data,
    enabled: Boolean(selectedQuizId),
  });

  const handleSelectQuiz = (e) => {
    const id = e.target.value;
    setSelectedQuizId(id);
    if (id) setSearchParams({ quizId: id });
  };

  const handleExportCsv = async () => {
    if (!selectedQuizId) return;
    try {
      const blob = await resultService.exportQuizResultsCsv(selectedQuizId);
      downloadBlobAsFile(blob, `quiz_${selectedQuizId}_results.csv`);
    } catch {
      toast.error('Failed to export quiz results CSV');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const data = analyticsQuery.data || {};
  const questionChartData = (data.questionAccuracy || []).map((q, idx) => ({
    label: `Q${idx + 1}`,
    accuracy: q.accuracyPercent,
  }));

  return {
    quizzes: quizzesQuery.data || [],
    selectedQuizId,
    handleSelectQuiz,
    isLoading: quizzesQuery.isLoading || analyticsQuery.isLoading,
    summary: data.summary || {
      totalAttempts: 0,
      averageMarks: 0,
      averagePercentage: 0,
      highestMarks: 0,
      lowestMarks: 0,
    },
    leaderboard: data.leaderboard || [],
    results: data.results || [],
    questionAccuracy: data.questionAccuracy || [],
    questionChartData,
    handleExportCsv,
    handlePrint,
  };
}
