import { z } from 'zod';

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2).max(255),
    parentId: z.coerce.string().optional(),
    description: z.string().optional(),
    image: z.string().optional(),
    metaTitle: z.string().max(255).optional(),
    metaDesc: z.string().optional(),
    sortOrder: z.number().int().default(0),
    status: z.boolean().default(true),
  }),
});

export const updateCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2).max(255).optional(),
    parentId: z.coerce.string().nullable().optional(),
    description: z.string().optional(),
    image: z.string().optional(),
    metaTitle: z.string().max(255).optional(),
    metaDesc: z.string().optional(),
    sortOrder: z.number().int().optional(),
    status: z.boolean().optional(),
  }),
});
