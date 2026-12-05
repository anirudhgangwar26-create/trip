import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createStudentSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Name is required').max(100),
    email: z.string().trim().email('Valid email is required').transform((v) => v.toLowerCase()),
    rollNumber: z.string().trim().max(50).optional().nullable(),
    classId: objectId,
    department: z.string().trim().max(120).optional().default(''),
    temporaryPassword: z.string().min(6).max(100).optional(),
  }),
};

export const updateStudentSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    rollNumber: z.string().trim().max(50).optional().nullable(),
    classId: objectId.optional(),
    department: z.string().trim().max(120).optional(),
    isActive: z.boolean().optional(),
  }),
};

export const importStudentCsvBodySchema = {
  body: z.object({
    classId: objectId,
  }),
};
