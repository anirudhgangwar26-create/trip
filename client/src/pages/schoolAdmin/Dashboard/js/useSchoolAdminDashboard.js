import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '../../../../services/analyticsService';

export function useSchoolAdminDashboard() {
  const query = useQuery({
    queryKey: ['school-admin-overview'],
    queryFn: async () => {
      const res = await analyticsService.getSchoolAdminOverview();
      return res.data;
    },
  });

  const kpis = query.data?.kpis || {
    departmentsCount: 0,
    classesCount: 0,
    subjectsCount: 0,
    teachersCount: 0,
    studentsCount: 0,
    activeQuizzesCount: 0,
    totalAttemptsCount: 0,
  };

  const departmentPerformance = query.data?.departmentPerformance || [];
  const quizStatusCounts = (query.data?.quizStatusCounts || []).map((item) => ({
    name: item.status ? item.status.toUpperCase() : 'UNKNOWN',
    value: item.count || 0,
  }));

  return {
    kpis,
    departmentPerformance,
    quizStatusCounts,
    isLoading: query.isLoading,
  };
}
