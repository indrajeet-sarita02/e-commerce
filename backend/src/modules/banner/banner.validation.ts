import { z } from 'zod';

export const createBannerSchema = z.object({
  body: z.object({
    title: z.string().max(255).optional(),
    subtitle: z.string().max(255).optional(),
    imageUrl: z.string(),
    linkUrl: z.string().optional(),
    type: z.enum(['homepage', 'category', 'offer', 'popup']),
    categoryId: z.coerce.string().optional(),
    sortOrder: z.number().int().default(0),
    startsAt: z.string(),
    expiresAt: z.string(),
    status: z.boolean().default(true),
  }),
});

export const updateBannerSchema = z.object({
  body: z.object({
    title: z.string().max(255).optional(),
    subtitle: z.string().max(255).optional(),
    imageUrl: z.string().optional(),
    linkUrl: z.string().optional(),
    type: z.enum(['homepage', 'category', 'offer', 'popup']).optional(),
    categoryId: z.coerce.string().optional(),
    sortOrder: z.number().int().optional(),
    startsAt: z.string().optional(),
    expiresAt: z.string().optional(),
    status: z.boolean().optional(),
  }),
});
