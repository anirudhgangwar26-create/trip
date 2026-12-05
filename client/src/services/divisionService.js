import apiClient from './apiClient';

export const divisionService = {
  list(params) {
    return apiClient.get('/divisions', { params });
  },
  create(payload) {
    return apiClient.post('/divisions', payload);
  },
  update(id, payload) {
    return apiClient.put(`/divisions/${id}`, payload);
  },
  remove(id) {
    return apiClient.delete(`/divisions/${id}`);
  },
};
