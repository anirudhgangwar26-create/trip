import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { ROLE_HOME_ROUTES } from '../utils/constants';

export const AuthContext = createContext(null);

export function useAuthState() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCurrentUser = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await authService.getMe();
      setUser(response.data?.user || null);
    } catch {
      setUser(null);
      window.sessionStorage.removeItem('qp_access_token');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials);
    const { user: loggedInUser, token } = response.data;
    if (token) {
      window.sessionStorage.setItem('qp_access_token', token);
    }
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      window.sessionStorage.removeItem('qp_access_token');
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    await fetchCurrentUser();
  }, [fetchCurrentUser]);

  const getHomePath = useCallback(
    (targetUser = user) => {
      if (!targetUser) return '/login';
      if (targetUser.mustChangePassword) return '/change-password';
      return ROLE_HOME_ROUTES[targetUser.role] || '/login';
    },
    [user]
  );

  return useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
      refreshUser,
      setUser,
      getHomePath,
    }),
    [user, isLoading, login, logout, refreshUser, getHomePath]
  );
}
