import apiClient from './apiClient';

export const questionBankService = {
  list(params) {
    return apiClient.get('/question-banks', { params });
  },
  getById(id) {
    return apiClient.get(`/question-banks/${id}`);
  },
  create(payload) {
    return apiClient.post('/question-banks', payload);
  },
  update(id, payload) {
    return apiClient.put(`/question-banks/${id}`, payload);
  },
  addQuestions(id, questionIds) {
    return apiClient.post(`/question-banks/${id}/questions`, { questionIds });
  },
  removeQuestion(id, questionId) {
    return apiClient.delete(`/question-banks/${id}/questions/${questionId}`);
  },
  remove(id) {
    return apiClient.delete(`/question-banks/${id}`);
  },
};
