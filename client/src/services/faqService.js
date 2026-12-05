import apiClient from './apiClient';

export const faqService = {
  listPublic() {
    return apiClient.get('/faqs/public');
  },
  listAll() {
    return apiClient.get('/faqs');
  },
  create(payload) {
    return apiClient.post('/faqs', payload);
  },
  update(id, payload) {
    return apiClient.put(`/faqs/${id}`, payload);
  },
  remove(id) {
    return apiClient.delete(`/faqs/${id}`);
  },
};
