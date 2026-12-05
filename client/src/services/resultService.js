import apiClient from './apiClient';

export const resultService = {
  listMy(params) {
    return apiClient.get('/results/my', { params });
  },
  getQuizResults(quizId) {
    return apiClient.get(`/results/quiz/${quizId}`);
  },
  exportQuizResultsCsv(quizId) {
    return apiClient.get(`/results/quiz/${quizId}/export`, { responseType: 'blob' });
  },
};
