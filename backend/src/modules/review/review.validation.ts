import { z } from 'zod';

export const createReviewSchema = z.object({
  body: z.object({
    rating: z.number().int().min(1).max(5),
    title: z.string().max(255).optional(),
    comment: z.string().optional(),
    images: z.string().optional(),
  }),
});

export const updateReviewSchema = z.object({
  body: z.object({
    isApproved: z.boolean(),
  }),
});
