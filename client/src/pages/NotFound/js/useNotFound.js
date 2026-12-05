import { useAuth } from '../../../hooks/useAuth';
import { ROUTE_PATHS } from '../../../routes/routePaths';

export function useNotFound() {
  const { isAuthenticated, user, getHomePath } = useAuth();
  const returnPath = isAuthenticated && user ? getHomePath(user) : ROUTE_PATHS.LANDING;

  return {
    isAuthenticated,
    returnPath,
  };
}
