import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../../../hooks/useAuth';
import { useToast } from '../../../../hooks/useToast';
import { analyticsService } from '../../../../services/analyticsService';
import { announcementService } from '../../../../services/announcementService';
import { extractApiError } from '../../../../utils/apiError';

export function useStudentDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [kpis, setKpis] = useState({
    liveQuizzesCount: 0,
    upcomingQuizzesCount: 0,
    completedAttemptsCount: 0,
    averagePercentage: 0,
  });
  const [quizzes, setQuizzes] = useState([]);
  const [recentResults, setRecentResults] = useState([]);
  const [performanceChart, setPerformanceChart] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  const loadDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      const [overviewRes, annRes] = await Promise.all([
        analyticsService.getStudentOverview(),
        announcementService.list({ limit: 4 }),
      ]);

      const data = overviewRes.data || {};
      setKpis(
        data.kpis || {
          liveQuizzesCount: 0,
          upcomingQuizzesCount: 0,
          completedAttemptsCount: 0,
          averagePercentage: 0,
        }
      );
      setQuizzes(data.quizzes || []);
      setRecentResults(data.recentResults || []);
      setPerformanceChart(data.performanceChart || []);
      setAnnouncements(annRes.data || []);
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to load student dashboard.'));
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return {
    user,
    isLoading,
    kpis,
    quizzes,
    recentResults,
    performanceChart,
    announcements,
    reload: loadDashboard,
  };
}
