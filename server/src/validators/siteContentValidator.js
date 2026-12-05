import { z } from 'zod';
import { SITE_CONTENT_TYPES } from '../config/constants.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const createSiteContentSchema = {
  body: z.object({
    sectionType: z.enum(Object.values(SITE_CONTENT_TYPES)),
    title: z.string().trim().min(2, 'Title is required').max(160),
    subtitle: z.string().trim().max(300).optional().default(''),
    description: z.string().trim().max(1000).optional().default(''),
    imageUrl: z.string().trim().max(500).optional().default(''),
    ctaText: z.string().trim().max(80).optional().default(''),
    ctaLink: z.string().trim().max(200).optional().default('/login'),
    iconName: z.string().trim().max(60).optional().default(''),
    authorName: z.string().trim().max(100).optional().default(''),
    authorRole: z.string().trim().max(120).optional().default(''),
    order: z.coerce.number().int().min(0).optional().default(0),
    isActive: z.boolean().optional().default(true),
  }),
};

export const updateSiteContentSchema = {
  params: z.object({ id: objectId }),
  body: createSiteContentSchema.body.partial(),
};
