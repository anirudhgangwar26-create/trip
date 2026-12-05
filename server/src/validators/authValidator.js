import { z } from 'zod';

export const loginSchema = {
  body: z.object({
    email: z.string().trim().email('Valid email is required').transform((v) => v.toLowerCase()),
    password: z.string().min(1, 'Password is required'),
  }),
};

export const changePasswordSchema = {
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(6, 'New password must be at least 6 characters')
      .max(100, 'New password cannot exceed 100 characters'),
  }),
};

export const updateProfileSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).optional(),
    department: z.string().trim().max(120).optional(),
  }),
};
