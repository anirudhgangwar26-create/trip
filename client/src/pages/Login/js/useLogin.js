import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { ROUTE_PATHS } from '../../../routes/routePaths';

const loginFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid institutional email'),
  password: z.string().min(1, 'Password is required'),
});

export function useLogin() {
  const { login, isAuthenticated, isLoading, user, getHomePath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      navigate(getHomePath(user), { replace: true });
    }
  }, [isLoading, isAuthenticated, user, navigate, getHomePath]);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const onSubmit = handleSubmit(async (values) => {
    setServerError('');
    try {
      const loggedInUser = await login(values);
      toast.success(`Welcome back, ${loggedInUser.name}`);
      if (loggedInUser.mustChangePassword) {
        navigate(ROUTE_PATHS.CHANGE_PASSWORD, { replace: true });
        return;
      }
      const fromPath = location.state?.from?.pathname;
      if (fromPath && fromPath !== ROUTE_PATHS.LOGIN) {
        navigate(fromPath, { replace: true });
      } else {
        navigate(getHomePath(loggedInUser), { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to sign in. Check your credentials.';
      setServerError(msg);
      toast.error(msg);
    }
  });

  return {
    register,
    errors,
    isSubmitting,
    showPassword,
    serverError,
    togglePasswordVisibility,
    onSubmit,
  };
}
