import apiClient from './apiClient';

export const classService = {
  list(params) {
    return apiClient.get('/classes', { params });
  },
  create(payload) {
    return apiClient.post('/classes', payload);
  },
  update(id, payload) {
    return apiClient.put(`/classes/${id}`, payload);
  },
  assignTeachers(id, teacherIds) {
    return apiClient.put(`/classes/${id}/teachers`, { teacherIds });
  },
  remove(id) {
    return apiClient.delete(`/classes/${id}`);
  },
};
