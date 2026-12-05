import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { ROUTE_PATHS } from '../../../routes/routePaths';

export function useDashboardLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleToggleCollapse = () => setSidebarCollapsed((prev) => !prev);
  const handleOpenMobileSidebar = () => setMobileSidebarOpen(true);
  const handleCloseMobileSidebar = () => setMobileSidebarOpen(false);

  const handleLogout = async () => {
    await logout();
    navigate(ROUTE_PATHS.LOGIN, { replace: true });
  };

  return {
    user,
    sidebarCollapsed,
    mobileSidebarOpen,
    handleToggleCollapse,
    handleOpenMobileSidebar,
    handleCloseMobileSidebar,
    handleLogout,
  };
}
