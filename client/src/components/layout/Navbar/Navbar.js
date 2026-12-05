import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { useTheme } from '../../../hooks/useTheme';

export function useNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, getHomePath } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const toggleMobileMenu = () => setMobileOpen((prev) => !prev);
  const closeMobileMenu = () => setMobileOpen(false);

  return {
    mobileOpen,
    toggleMobileMenu,
    closeMobileMenu,
    isAuthenticated,
    user,
    dashboardPath: getHomePath(user),
    isDark,
    toggleTheme,
  };
}
