import { ChevronLeft, ChevronRight, LogOut, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import logoMark from '../../../assets/logo-mark.svg';
import { ROLE_LABELS } from '../../../utils/constants';
import { SIDEBAR_MENUS } from './Sidebar.js';
import './Sidebar.css';

export default function Sidebar({
  user,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onLogout,
}) {
  const menuItems = SIDEBAR_MENUS[user?.role] || [];
  const schoolLabel = user?.schoolId?.name || 'Platform Control';

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside
        className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''} ${
          mobileOpen ? 'sidebar--mobile-open' : ''
        }`}
        data-role={user?.role}
      >
        <div className="sidebar__header">
          <div className="sidebar__brand">
            <img src={logoMark} alt="QuizPulse" className="sidebar__logo" />
            {!collapsed && (
              <div className="sidebar__brand-text">
                <span className="sidebar__title">QuizPulse</span>
                <span className="sidebar__tenant">{schoolLabel}</span>
              </div>
            )}
          </div>
          <button
            type="button"
            className="sidebar__collapse-btn"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
          <button
            type="button"
            className="sidebar__mobile-close"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar__nav">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                }
                title={collapsed ? item.label : undefined}
              >
                <IconComponent size={19} className="sidebar__link-icon" />
                {!collapsed && <span className="sidebar__link-label">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar__footer">
          {!collapsed && (
            <div className="sidebar__role-box">
              <span className="sidebar__role-label">{ROLE_LABELS[user?.role] || 'User'}</span>
              <span className="sidebar__user-email">{user?.email}</span>
            </div>
          )}
          <button type="button" className="sidebar__logout-btn" onClick={onLogout}>
            <LogOut size={18} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
