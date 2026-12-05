import apiClient from './apiClient';

export const questionService = {
  list(params) {
    return apiClient.get('/questions', { params });
  },
  create(payload) {
    return apiClient.post('/questions', payload);
  },
  update(id, payload) {
    return apiClient.put(`/questions/${id}`, payload);
  },
  remove(id) {
    return apiClient.delete(`/questions/${id}`);
  },
  importCsv(file, subjectId, questionBankId) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('subjectId', subjectId);
    if (questionBankId) formData.append('questionBankId', questionBankId);
    return apiClient.post('/questions/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  downloadTemplate() {
    return apiClient.get('/questions/template', { responseType: 'blob' });
  },
};
