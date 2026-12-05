import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const schoolIdParamSchema = {
  params: z.object({
    id: objectId,
  }),
};

export const createSchoolSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'School name is required').max(150),
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{2,20}$/, 'Code must be 2-20 alphanumeric, _ or - characters'),
    address: z.string().trim().max(300).optional().default(''),
    city: z.string().trim().max(100).optional().default(''),
    contactEmail: z
      .string()
      .trim()
      .email('Invalid contact email')
      .optional()
      .or(z.literal(''))
      .default(''),
    contactPhone: z.string().trim().max(30).optional().default(''),
    logoUrl: z.string().trim().max(500).optional().default(''),
  }),
};

export const updateSchoolSchema = {
  params: z.object({
    id: objectId,
  }),
  body: z.object({
    name: z.string().trim().min(2).max(150).optional(),
    address: z.string().trim().max(300).optional(),
    city: z.string().trim().max(100).optional(),
    contactEmail: z.string().trim().email('Invalid contact email').optional().or(z.literal('')),
    contactPhone: z.string().trim().max(30).optional(),
    logoUrl: z.string().trim().max(500).optional(),
    isActive: z.boolean().optional(),
  }),
};
