import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createFeedbackSchema = {
  body: z.object({
    quizId: objectId,
    rating: z.coerce.number().int().min(1, 'Rating must be 1 to 5').max(5, 'Rating must be 1 to 5'),
    comments: z.string().trim().max(1000).optional().default(''),
  }),
};
