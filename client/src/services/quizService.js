import apiClient from './apiClient';

export const quizService = {
  list(params) {
    return apiClient.get('/quizzes', { params });
  },
  getById(id) {
    return apiClient.get(`/quizzes/${id}`);
  },
  create(payload) {
    return apiClient.post('/quizzes', payload);
  },
  update(id, payload) {
    return apiClient.put(`/quizzes/${id}`, payload);
  },
  assignClasses(id, classIds) {
    return apiClient.put(`/quizzes/${id}/classes`, { classIds });
  },
  publish(id) {
    return apiClient.post(`/quizzes/${id}/publish`);
  },
  close(id) {
    return apiClient.post(`/quizzes/${id}/close`);
  },
  duplicate(id) {
    return apiClient.post(`/quizzes/${id}/duplicate`);
  },
  remove(id) {
    return apiClient.delete(`/quizzes/${id}`);
  },
};
