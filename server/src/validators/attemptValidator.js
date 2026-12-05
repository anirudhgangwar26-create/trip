import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const responseItemSchema = z.object({
  questionId: objectId,
  selectedOptionId: objectId.nullable().optional(),
  markedForReview: z.boolean().optional(),
});

export const startAttemptSchema = {
  body: z.object({
    quizId: objectId,
  }),
};

export const saveAttemptSchema = {
  params: z.object({
    id: objectId,
  }),
  body: z.object({
    responses: z.array(responseItemSchema),
  }),
};

export const submitAttemptSchema = {
  params: z.object({
    id: objectId,
  }),
  body: z.object({
    responses: z.array(responseItemSchema).optional().default([]),
  }),
};
