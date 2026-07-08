import { z } from 'zod';

export const adjustStockSchema = z.object({
  body: z.object({
    stock: z.number().int().nonnegative(),
    lowStockThreshold: z.number().int().nonnegative().optional(),
  }),
});
