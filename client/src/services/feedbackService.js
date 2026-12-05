import apiClient from './apiClient';

export const feedbackService = {
  list(params) {
    return apiClient.get('/feedback', { params });
  },
  submit(payload) {
    return apiClient.post('/feedback', payload);
  },
};
