import apiClient from './apiClient';

export const departmentService = {
  list(params) {
    return apiClient.get('/departments', { params });
  },
  create(payload) {
    return apiClient.post('/departments', payload);
  },
  update(id, payload) {
    return apiClient.put(`/departments/${id}`, payload);
  },
  remove(id) {
    return apiClient.delete(`/departments/${id}`);
  },
};
