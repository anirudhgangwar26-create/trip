import apiClient from './apiClient';

export const siteContentService = {
  getPublicLanding() {
    return apiClient.get('/site-content/public');
  },
  listAll(params) {
    return apiClient.get('/site-content', { params });
  },
  create(payload) {
    return apiClient.post('/site-content', payload);
  },
  update(id, payload) {
    return apiClient.put(`/site-content/${id}`, payload);
  },
  remove(id) {
    return apiClient.delete(`/site-content/${id}`);
  },
};
