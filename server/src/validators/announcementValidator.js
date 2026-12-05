import { z } from 'zod';
import { ANNOUNCEMENT_PRIORITY, ANNOUNCEMENT_SCOPE } from '../config/constants.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createAnnouncementSchema = {
  body: z.object({
    title: z.string().trim().min(2, 'Title is required').max(180),
    content: z.string().trim().min(2, 'Content is required'),
    classIds: z.array(objectId).optional().default([]),
    priority: z
      .enum([ANNOUNCEMENT_PRIORITY.LOW, ANNOUNCEMENT_PRIORITY.MEDIUM, ANNOUNCEMENT_PRIORITY.HIGH])
      .optional()
      .default(ANNOUNCEMENT_PRIORITY.MEDIUM),
    scope: z
      .enum([ANNOUNCEMENT_SCOPE.PLATFORM, ANNOUNCEMENT_SCOPE.SCHOOL, ANNOUNCEMENT_SCOPE.CLASS])
      .optional(),
    publishAt: z.coerce.date().optional(),
    expiresAt: z.coerce.date().nullable().optional(),
  }),
};

export const updateAnnouncementSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    title: z.string().trim().min(2).max(180).optional(),
    content: z.string().trim().min(2).optional(),
    classIds: z.array(objectId).optional(),
    priority: z
      .enum([ANNOUNCEMENT_PRIORITY.LOW, ANNOUNCEMENT_PRIORITY.MEDIUM, ANNOUNCEMENT_PRIORITY.HIGH])
      .optional(),
    isActive: z.boolean().optional(),
    publishAt: z.coerce.date().optional(),
    expiresAt: z.coerce.date().nullable().optional(),
  }),
};
