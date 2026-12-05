import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createQuestionBankSchema = {
  body: z.object({
    bankName: z.string().trim().min(2, 'Bank name is required').max(150),
    description: z.string().trim().max(500).optional().default(''),
    subjectId: objectId,
    questionIds: z.array(objectId).optional().default([]),
    isPublic: z.boolean().optional().default(false),
  }),
};

export const updateQuestionBankSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    bankName: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().max(500).optional(),
    isPublic: z.boolean().optional(),
    questionIds: z.array(objectId).optional(),
  }),
};

export const bankQuestionsSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    questionIds: z.array(objectId).min(1, 'At least one questionId is required'),
  }),
};
