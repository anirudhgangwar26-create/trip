import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createYearSchema = {
  body: z.object({
    departmentId: objectId,
    name: z.string().trim().min(1, 'Year name is required').max(50),
    order: z.coerce.number().int().min(1, 'Order must be at least 1'),
  }),
};

export const updateYearSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    name: z.string().trim().min(1).max(50).optional(),
    order: z.coerce.number().int().min(1).optional(),
  }),
};
