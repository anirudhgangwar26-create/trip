import { z } from 'zod';
import { QUESTION_DIFFICULTY, QUESTION_TYPES } from '../config/constants.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const optionInputSchema = z.object({
  optionText: z.string().trim().min(1, 'Option text cannot be empty'),
  isCorrect: z.boolean(),
  order: z.coerce.number().int().min(1).optional(),
});

function validateOptionsByType(data, ctx) {
  if (!data.options) return;
  const correctCount = data.options.filter((opt) => opt.isCorrect).length;

  if (data.questionType === QUESTION_TYPES.TRUE_FALSE && data.options.length !== 2) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['options'],
      message: 'True/False questions must have exactly 2 options.',
    });
  }
  if (data.questionType === QUESTION_TYPES.MCQ && data.options.length < 2) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['options'],
      message: 'MCQ questions must have at least 2 options.',
    });
  }
  if (correctCount !== 1) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['options'],
      message: 'Exactly one option must be marked as correct.',
    });
  }
}

export const createQuestionSchema = {
  body: z
    .object({
      questionText: z.string().trim().min(3, 'Question text is required'),
      questionType: z.enum([QUESTION_TYPES.MCQ, QUESTION_TYPES.TRUE_FALSE]),
      subjectId: objectId,
      marks: z.coerce.number().min(0.5, 'Marks must be at least 0.5'),
      difficulty: z
        .enum([QUESTION_DIFFICULTY.EASY, QUESTION_DIFFICULTY.MEDIUM, QUESTION_DIFFICULTY.HARD])
        .optional()
        .default(QUESTION_DIFFICULTY.MEDIUM),
      topic: z.string().trim().max(120).optional().default(''),
      explanation: z.string().trim().max(1000).optional().default(''),
      options: z.array(optionInputSchema).min(2),
      questionBankId: objectId.optional(),
    })
    .superRefine(validateOptionsByType),
};

export const updateQuestionSchema = {
  params: z.object({ id: objectId }),
  body: z
    .object({
      questionText: z.string().trim().min(3).optional(),
      questionType: z.enum([QUESTION_TYPES.MCQ, QUESTION_TYPES.TRUE_FALSE]).optional(),
      subjectId: objectId.optional(),
      marks: z.coerce.number().min(0.5).optional(),
      difficulty: z
        .enum([QUESTION_DIFFICULTY.EASY, QUESTION_DIFFICULTY.MEDIUM, QUESTION_DIFFICULTY.HARD])
        .optional(),
      topic: z.string().trim().max(120).optional(),
      explanation: z.string().trim().max(1000).optional(),
      isActive: z.boolean().optional(),
      options: z.array(optionInputSchema).min(2).optional(),
    })
    .superRefine((data, ctx) => {
      if (data.options && data.questionType) {
        validateOptionsByType(data, ctx);
      } else if (data.options) {
        const correctCount = data.options.filter((opt) => opt.isCorrect).length;
        if (correctCount !== 1) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['options'],
            message: 'Exactly one option must be marked as correct.',
          });
        }
      }
    }),
};
