import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { useTheme } from '../../../hooks/useTheme';
import { ROUTE_PATHS } from '../../../routes/routePaths';
import { notificationService } from '../../../services/notificationService';
import { USER_ROLES } from '../../../utils/constants';

export function useTopbar() {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ['notifications', 'unreadCount'],
    queryFn: () => notificationService.list({ limit: 5 }),
    enabled: Boolean(user),
    refetchInterval: 60 * 1000,
  });

  const unreadCount = data?.data?.unreadCount || 0;

  const handleOpenNotifications = () => {
    if (user?.role === USER_ROLES.STUDENT) {
      navigate(ROUTE_PATHS.STUDENT_NOTIFICATIONS);
    }
  };

  return {
    user,
    isDark,
    toggleTheme,
    unreadCount,
    handleOpenNotifications,
  };
}
