import apiClient from './apiClient';

export const attemptService = {
  listMy(params) {
    return apiClient.get('/attempts/my', { params });
  },
  start(quizId) {
    return apiClient.post('/attempts/start', { quizId });
  },
  autoSave(attemptId, responses) {
    return apiClient.put(`/attempts/${attemptId}/save`, { responses });
  },
  submit(attemptId, responses = []) {
    return apiClient.post(`/attempts/${attemptId}/submit`, { responses });
  },
  getResult(attemptId) {
    return apiClient.get(`/attempts/${attemptId}/result`);
  },
};
