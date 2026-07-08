import { z } from 'zod';

export const createBlogPostSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(255),
    content: z.string().optional(),
    excerpt: z.string().optional(),
    featuredImage: z.string().optional(),
    tags: z.string().optional(),
    status: z.enum(['draft', 'published', 'archived']).default('draft'),
  }),
});

export const updateBlogPostSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(255).optional(),
    content: z.string().optional(),
    excerpt: z.string().optional(),
    featuredImage: z.string().optional(),
    tags: z.string().optional(),
    status: z.enum(['draft', 'published', 'archived']).optional(),
  }),
});
