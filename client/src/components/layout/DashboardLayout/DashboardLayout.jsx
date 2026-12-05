import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar/Sidebar.jsx';
import Topbar from '../Topbar/Topbar.jsx';
import { useDashboardLayout } from './DashboardLayout.js';
import './DashboardLayout.css';

export default function DashboardLayout() {
  const {
    user,
    sidebarCollapsed,
    mobileSidebarOpen,
    handleToggleCollapse,
    handleOpenMobileSidebar,
    handleCloseMobileSidebar,
    handleLogout,
  } = useDashboardLayout();

  return (
    <div className="dashboard-layout">
      <Sidebar
        user={user}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onToggleCollapse={handleToggleCollapse}
        onCloseMobile={handleCloseMobileSidebar}
        onLogout={handleLogout}
      />
      <div
        className={`dashboard-layout__main ${
          sidebarCollapsed ? 'dashboard-layout__main--collapsed' : ''
        }`}
      >
        <Topbar onOpenMobileSidebar={handleOpenMobileSidebar} />
        <main className="dashboard-layout__content animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
