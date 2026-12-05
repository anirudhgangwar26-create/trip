import apiClient from './apiClient';

export const schoolService = {
  list(params) {
    return apiClient.get('/schools', { params });
  },
  getById(id) {
    return apiClient.get(`/schools/${id}`);
  },
  create(payload) {
    return apiClient.post('/schools', payload);
  },
  update(id, payload) {
    return apiClient.put(`/schools/${id}`, payload);
  },
  toggleStatus(id) {
    return apiClient.patch(`/schools/${id}/toggle-status`);
  },
  getMySchool() {
    return apiClient.get('/schools/my-school');
  },
  updateMySchool(payload) {
    return apiClient.put('/schools/my-school', payload);
  },
};
