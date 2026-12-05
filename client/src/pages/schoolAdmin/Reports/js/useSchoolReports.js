import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '../../../../services/analyticsService';
import { downloadTextAsCsv } from '../../../../utils/csvDownload';

export function useSchoolReports() {
  const query = useQuery({
    queryKey: ['school-admin-reports'],
    queryFn: async () => {
      const res = await analyticsService.getSchoolAdminReports();
      return res.data;
    },
  });

  const report = query.data || {
    participationRate: 0,
    totalStudents: 0,
    totalQuizzes: 0,
    totalResults: 0,
    departmentReport: [],
  };

  const exportCsv = () => {
    const headers = ['Department,Code,Students,Attempts Evaluated,Avg Percentage'];
    const rows = (report.departmentReport || []).map(
      (d) =>
        `"${d.departmentName}","${d.departmentCode}",${d.studentCount},${d.attemptsEvaluated},${d.avgPercentage}`
    );
    downloadTextAsCsv([...headers, ...rows].join('\n'), 'school_department_report.csv');
  };

  const printReport = () => {
    window.print();
  };

  return {
    report,
    isLoading: query.isLoading,
    exportCsv,
    printReport,
  };
}
