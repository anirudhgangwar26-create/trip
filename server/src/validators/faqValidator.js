import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createFaqSchema = {
  body: z.object({
    question: z.string().trim().min(5, 'Question is required').max(300),
    answer: z.string().trim().min(5, 'Answer is required'),
    order: z.coerce.number().int().min(0).optional().default(0),
    isActive: z.boolean().optional().default(true),
  }),
};

export const updateFaqSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    question: z.string().trim().min(5).max(300).optional(),
    answer: z.string().trim().min(5).optional(),
    order: z.coerce.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
  }),
};
