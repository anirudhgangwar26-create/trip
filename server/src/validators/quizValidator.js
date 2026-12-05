import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createQuizSchema = {
  body: z
    .object({
      title: z.string().trim().min(2, 'Quiz title is required').max(180),
      description: z.string().trim().max(1000).optional().default(''),
      subjectId: objectId,
      classIds: z.array(objectId).optional().default([]),
      questionIds: z.array(objectId).optional().default([]),
      duration: z.coerce.number().int().min(1, 'Duration must be at least 1 minute'),
      attemptLimit: z.coerce.number().int().min(1).optional().default(1),
      negativeMarking: z.boolean().optional().default(false),
      negativeMarkValue: z.coerce.number().min(0).optional().default(0),
      startTime: z.coerce.date(),
      endTime: z.coerce.date(),
      shuffleQuestions: z.boolean().optional().default(false),
      shuffleOptions: z.boolean().optional().default(false),
      showResults: z.boolean().optional().default(true),
    })
    .refine((data) => data.endTime > data.startTime, {
      message: 'endTime must be later than startTime',
      path: ['endTime'],
    }),
};

export const updateQuizSchema = {
  params: z.object({ id: objectId }),
  body: z
    .object({
      title: z.string().trim().min(2).max(180).optional(),
      description: z.string().trim().max(1000).optional(),
      subjectId: objectId.optional(),
      classIds: z.array(objectId).optional(),
      questionIds: z.array(objectId).optional(),
      duration: z.coerce.number().int().min(1).optional(),
      attemptLimit: z.coerce.number().int().min(1).optional(),
      negativeMarking: z.boolean().optional(),
      negativeMarkValue: z.coerce.number().min(0).optional(),
      startTime: z.coerce.date().optional(),
      endTime: z.coerce.date().optional(),
      shuffleQuestions: z.boolean().optional(),
      shuffleOptions: z.boolean().optional(),
      showResults: z.boolean().optional(),
    })
    .refine(
      (data) => {
        if (data.startTime && data.endTime) {
          return data.endTime > data.startTime;
        }
        return true;
      },
      { message: 'endTime must be later than startTime', path: ['endTime'] }
    ),
};

export const assignQuizClassesSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    classIds: z.array(objectId).min(1, 'Select at least one class'),
  }),
};
