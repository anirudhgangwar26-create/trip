import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createSchoolAdminSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Name is required').max(100),
    email: z.string().trim().email('Valid email is required').transform((v) => v.toLowerCase()),
    schoolId: objectId,
    employeeId: z.string().trim().max(50).optional().nullable(),
    department: z.string().trim().max(100).optional().default('Administration'),
    temporaryPassword: z.string().min(6).max(100).optional(),
  }),
};

export const updateSchoolAdminSchema = {
  params: z.object({
    id: objectId,
  }),
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    employeeId: z.string().trim().max(50).optional().nullable(),
    department: z.string().trim().max(100).optional(),
    isActive: z.boolean().optional(),
  }),
};

export const resetSchoolAdminPasswordSchema = {
  params: z.object({
    id: objectId,
  }),
  body: z.object({
    temporaryPassword: z.string().min(6).max(100).optional(),
  }),
};
