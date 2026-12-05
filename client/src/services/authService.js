import apiClient from './apiClient';

export const authService = {
  login(credentials) {
    return apiClient.post('/auth/login', credentials);
  },
  logout() {
    return apiClient.post('/auth/logout');
  },
  getMe() {
    return apiClient.get('/auth/me');
  },
  changePassword(payload) {
    return apiClient.put('/auth/change-password', payload);
  },
  updateProfile(payload) {
    return apiClient.put('/auth/profile', payload);
  },
};
