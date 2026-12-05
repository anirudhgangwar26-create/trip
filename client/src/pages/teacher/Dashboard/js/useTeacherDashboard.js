import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '../../../../services/analyticsService';

export function useTeacherDashboard() {
  const query = useQuery({
    queryKey: ['teacher-overview'],
    queryFn: async () => {
      const res = await analyticsService.getTeacherOverview();
      return res.data;
    },
  });

  return {
    kpis: query.data?.kpis || {
      myClassesCount: 0,
      totalQuizzesCount: 0,
      activeQuizzesCount: 0,
      myQuestionsCount: 0,
    },
    myClasses: query.data?.myClasses || [],
    activeQuizzes: query.data?.activeQuizzes || [],
    upcomingQuizzes: query.data?.upcomingQuizzes || [],
    recentResults: query.data?.recentResults || [],
    isLoading: query.isLoading,
  };
}
