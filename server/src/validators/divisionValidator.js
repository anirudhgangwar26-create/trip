import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createDivisionSchema = {
  body: z.object({
    yearId: objectId,
    name: z.string().trim().toUpperCase().min(1, 'Division name is required').max(20),
  }),
};

export const updateDivisionSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    name: z.string().trim().toUpperCase().min(1).max(20),
  }),
};
