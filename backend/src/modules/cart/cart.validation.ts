import { z } from 'zod';

export const addItemSchema = z.object({
  body: z.object({
    productId: z.coerce.string(),
    variantId: z.coerce.string().optional(),
    quantity: z.number().int().positive().default(1),
  }),
});

export const updateItemSchema = z.object({
  body: z.object({
    quantity: z.number().int().positive(),
  }),
});

export const applyCouponSchema = z.object({
  body: z.object({
    code: z.string().min(1),
  }),
});
