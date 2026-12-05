import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebounce } from '../../../../hooks/useDebounce';
import { analyticsService } from '../../../../services/analyticsService';

export function useAdminDashboard() {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);

  const overviewQuery = useQuery({
    queryKey: ['admin-overview'],
    queryFn: async () => {
      const res = await analyticsService.getAdminOverview();
      return res.data;
    },
  });

  const searchQuery = useQuery({
    queryKey: ['admin-global-search', debouncedSearch],
    queryFn: async () => {
      const res = await analyticsService.adminGlobalSearch(debouncedSearch);
      return res.data;
    },
    enabled: debouncedSearch.trim().length >= 2,
  });

  const kpis = overviewQuery.data?.kpis || {
    totalSchools: 0,
    activeSchools: 0,
    totalSchoolAdmins: 0,
    totalTeachers: 0,
    totalStudents: 0,
    totalQuizzes: 0,
    totalAttempts: 0,
  };

  const schoolBreakdown = (overviewQuery.data?.schoolBreakdown || []).map((item) => ({
    school: item.code || item.name || 'School',
    attempts: item.attempts || 0,
  }));

  const recentTrend = overviewQuery.data?.recentAttemptsTrend || [];

  return {
    kpis,
    schoolBreakdown,
    recentTrend,
    isLoading: overviewQuery.isLoading,
    searchTerm,
    setSearchTerm,
    debouncedSearch,
    searchResults: searchQuery.data,
    isSearching: searchQuery.isFetching,
  };
}
