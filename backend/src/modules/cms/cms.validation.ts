import { z } from 'zod';

export const createCmsPageSchema = z.object({
  body: z.object({
    slug: z.string().min(2).max(255),
    title: z.string().min(2).max(255),
    content: z.string().optional(),
    metaTitle: z.string().max(255).optional(),
    metaDesc: z.string().optional(),
    status: z.boolean().default(true),
  }),
});

export const updateCmsPageSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(255).optional(),
    content: z.string().optional(),
    metaTitle: z.string().max(255).optional(),
    metaDesc: z.string().optional(),
    status: z.boolean().optional(),
  }),
});
