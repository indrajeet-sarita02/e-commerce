import { z } from 'zod';

export const createBrandSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(255),
    logo: z.string().optional(),
    description: z.string().optional(),
    status: z.boolean().default(true),
  }),
});

export const updateBrandSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(255).optional(),
    logo: z.string().optional(),
    description: z.string().optional(),
    status: z.boolean().optional(),
  }),
});
