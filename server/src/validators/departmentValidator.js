import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createDepartmentSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Department name is required').max(120),
    code: z.string().trim().toUpperCase().min(1, 'Department code is required').max(20),
  }),
};

export const updateDepartmentSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    code: z.string().trim().toUpperCase().min(1).max(20).optional(),
    isActive: z.boolean().optional(),
  }),
};
