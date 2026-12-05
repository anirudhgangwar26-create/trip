import apiClient from './apiClient';

export const yearService = {
  list(params) {
    return apiClient.get('/years', { params });
  },
  create(payload) {
    return apiClient.post('/years', payload);
  },
  update(id, payload) {
    return apiClient.put(`/years/${id}`, payload);
  },
  remove(id) {
    return apiClient.delete(`/years/${id}`);
  },
};
