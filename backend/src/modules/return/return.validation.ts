import { z } from 'zod';

export const createReturnSchema = z.object({
  body: z.object({
    orderId: z.coerce.string(),
    orderItemId: z.coerce.string(),
    reason: z.string().min(10),
  }),
});

export const processReturnSchema = z.object({
  body: z.object({
    adminNote: z.string().optional(),
  }),
});
