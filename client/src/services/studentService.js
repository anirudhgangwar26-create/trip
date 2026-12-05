import apiClient from './apiClient';

export const studentService = {
  list(params) {
    return apiClient.get('/students', { params });
  },
  create(payload) {
    return apiClient.post('/students', payload);
  },
  update(id, payload) {
    return apiClient.put(`/students/${id}`, payload);
  },
  resetPassword(id, payload = {}) {
    return apiClient.post(`/students/${id}/reset-password`, payload);
  },
  importCsv(file, classId) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('classId', classId);
    return apiClient.post('/students/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  downloadTemplate() {
    return apiClient.get('/students/template', { responseType: 'blob' });
  },
};
