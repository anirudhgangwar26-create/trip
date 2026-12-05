import { Bell, Menu, Moon, Sun } from 'lucide-react';
import { ROLE_LABELS } from '../../../utils/constants';
import Avatar from '../../ui/Avatar/Avatar';
import { useTopbar } from './Topbar.js';
import './Topbar.css';

export default function Topbar({ onOpenMobileSidebar }) {
  const { user, isDark, toggleTheme, unreadCount, handleOpenNotifications } = useTopbar();

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu-btn"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div className="topbar__context">
          <span className="topbar__school">{user?.schoolId?.name || 'QuizPulse Platform'}</span>
          <span className="topbar__role">{ROLE_LABELS[user?.role] || ''}</span>
        </div>
      </div>

      <div className="topbar__right">
        <button
          type="button"
          className="topbar__icon-btn"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          type="button"
          className="topbar__icon-btn topbar__bell-btn"
          onClick={handleOpenNotifications}
          aria-label="Notifications"
        >
          <Bell size={18} />
          {unreadCount > 0 && <span className="topbar__bell-dot">{unreadCount}</span>}
        </button>

        <div className="topbar__user">
          <Avatar name={user?.name} size="sm" />
          <div className="topbar__user-info">
            <span className="topbar__user-name">{user?.name}</span>
            <span className="topbar__user-sub">{user?.classId?.className || user?.department || 'Active'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
