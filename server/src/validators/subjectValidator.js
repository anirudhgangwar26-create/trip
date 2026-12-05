import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createSubjectSchema = {
  body: z.object({
    subjectName: z.string().trim().min(2, 'Subject name is required').max(120),
    subjectCode: z.string().trim().toUpperCase().min(2, 'Subject code is required').max(30),
    description: z.string().trim().max(500).optional().default(''),
    departmentId: objectId.optional().nullable().default(null),
    yearId: objectId.optional().nullable().default(null),
    teacherIds: z.array(objectId).optional().default([]),
    classIds: z.array(objectId).optional().default([]),
  }),
};

export const updateSubjectSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    subjectName: z.string().trim().min(2).max(120).optional(),
    subjectCode: z.string().trim().toUpperCase().min(2).max(30).optional(),
    description: z.string().trim().max(500).optional(),
    departmentId: objectId.optional().nullable(),
    yearId: objectId.optional().nullable(),
    teacherIds: z.array(objectId).optional(),
    classIds: z.array(objectId).optional(),
  }),
};
