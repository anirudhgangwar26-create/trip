import apiClient from './apiClient';

export const teacherService = {
  list(params) {
    return apiClient.get('/teachers', { params });
  },
  create(payload) {
    return apiClient.post('/teachers', payload);
  },
  update(id, payload) {
    return apiClient.put(`/teachers/${id}`, payload);
  },
  resetPassword(id, payload = {}) {
    return apiClient.post(`/teachers/${id}/reset-password`, payload);
  },
  importCsv(file) {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/teachers/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  downloadTemplate() {
    return apiClient.get('/teachers/template', { responseType: 'blob' });
  },
};
