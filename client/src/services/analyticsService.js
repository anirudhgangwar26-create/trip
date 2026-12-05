import apiClient from './apiClient';

export const analyticsService = {
  getAdminOverview() {
    return apiClient.get('/analytics/admin/overview');
  },
  adminGlobalSearch(q) {
    return apiClient.get('/analytics/admin/search', { params: { q } });
  },
  getSchoolAdminOverview() {
    return apiClient.get('/analytics/school-admin/overview');
  },
  getSchoolAdminReports() {
    return apiClient.get('/analytics/school-admin/reports');
  },
  getTeacherOverview() {
    return apiClient.get('/analytics/teacher/overview');
  },
  getStudentOverview() {
    return apiClient.get('/analytics/student/overview');
  },
};
