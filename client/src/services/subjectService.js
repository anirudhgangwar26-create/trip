import apiClient from './apiClient';

export const subjectService = {
  list(params) {
    return apiClient.get('/subjects', { params });
  },
  create(payload) {
    return apiClient.post('/subjects', payload);
  },
  update(id, payload) {
    return apiClient.put(`/subjects/${id}`, payload);
  },
  remove(id) {
    return apiClient.delete(`/subjects/${id}`);
  },
};
