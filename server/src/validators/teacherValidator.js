import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createTeacherSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Name is required').max(100),
    email: z.string().trim().email('Valid email is required').transform((v) => v.toLowerCase()),
    employeeId: z.string().trim().max(50).optional().nullable(),
    department: z.string().trim().max(120).optional().default(''),
    departmentIds: z.array(objectId).optional().default([]),
    classIds: z.array(objectId).optional().default([]),
    subjectIds: z.array(objectId).optional().default([]),
    temporaryPassword: z.string().min(6).max(100).optional(),
  }),
};

export const updateTeacherSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    employeeId: z.string().trim().max(50).optional().nullable(),
    department: z.string().trim().max(120).optional(),
    departmentIds: z.array(objectId).optional(),
    classIds: z.array(objectId).optional(),
    subjectIds: z.array(objectId).optional(),
    isActive: z.boolean().optional(),
  }),
};
