import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createClassSchema = {
  body: z.object({
    className: z.string().trim().min(2, 'Class name is required').max(100),
    semester: z.coerce.number().int().min(1).max(16),
    division: z.string().trim().min(1).max(20).optional(),
    academicYear: z.string().trim().min(4, 'Academic year is required (e.g., 2026-27)').max(20),
    departmentId: objectId,
    yearId: objectId,
    divisionId: objectId,
    teacherIds: z.array(objectId).optional().default([]),
  }),
};

export const updateClassSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    className: z.string().trim().min(2).max(100).optional(),
    semester: z.coerce.number().int().min(1).max(16).optional(),
    academicYear: z.string().trim().min(4).max(20).optional(),
    teacherIds: z.array(objectId).optional(),
  }),
};

export const assignClassTeachersSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    teacherIds: z.array(objectId),
  }),
};
