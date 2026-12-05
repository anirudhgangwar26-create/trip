import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Spinner from '../components/ui/Spinner/Spinner';
import { useAuth } from '../hooks/useAuth';
import { ROUTE_PATHS } from './routePaths';

export default function ProtectedRoute({ allowMustChangePassword = false }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Spinner fullScreen label="Loading your workspace..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTE_PATHS.LOGIN} state={{ from: location }} replace />;
  }

  if (user?.mustChangePassword && !allowMustChangePassword) {
    return <Navigate to={ROUTE_PATHS.CHANGE_PASSWORD} replace />;
  }

  return <Outlet />;
}
