import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { authService } from '../../../services/authService';
import { ROLE_HOME_ROUTES } from '../../../utils/constants';

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(6, 'New password must be at least 6 characters')
      .max(100, 'New password cannot exceed 100 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New password and confirmation do not match',
    path: ['confirmPassword'],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must differ from current password',
    path: ['newPassword'],
  });

export function useChangePassword() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const watchedNewPassword = watch('newPassword') || '';
  const hasMinLength = watchedNewPassword.length >= 6;
  const hasMixedChars = /[A-Za-z]/.test(watchedNewPassword) && /\d/.test(watchedNewPassword);

  const onSubmit = handleSubmit(async (values) => {
    setServerError('');
    try {
      await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      await refreshUser();
      toast.success('Password updated! Redirecting to your workspace.');
      const home = ROLE_HOME_ROUTES[user?.role] || '/';
      navigate(home, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update password.';
      setServerError(msg);
      toast.error(msg);
    }
  });

  const handleSignOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return {
    user,
    register,
    errors,
    isSubmitting,
    serverError,
    hasMinLength,
    hasMixedChars,
    onSubmit,
    handleSignOut,
  };
}
