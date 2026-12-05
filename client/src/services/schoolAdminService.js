import apiClient from './apiClient';

export const schoolAdminService = {
  list(params) {
    return apiClient.get('/school-admins', { params });
  },
  create(payload) {
    return apiClient.post('/school-admins', payload);
  },
  update(id, payload) {
    return apiClient.put(`/school-admins/${id}`, payload);
  },
  resetPassword(id, payload = {}) {
    return apiClient.post(`/school-admins/${id}/reset-password`, payload);
  },
};
