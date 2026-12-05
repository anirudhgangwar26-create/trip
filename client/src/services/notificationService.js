import apiClient from './apiClient';

export const notificationService = {
  list(params) {
    return apiClient.get('/notifications', { params });
  },
  markRead(id) {
    return apiClient.patch(`/notifications/${id}/read`);
  },
  markAllRead() {
    return apiClient.patch('/notifications/read-all');
  },
};
