import apiClient from './apiClient';

export const announcementService = {
  list(params) {
    return apiClient.get('/announcements', { params });
  },
  create(payload) {
    return apiClient.post('/announcements', payload);
  },
  update(id, payload) {
    return apiClient.put(`/announcements/${id}`, payload);
  },
  remove(id) {
    return apiClient.delete(`/announcements/${id}`);
  },
};
