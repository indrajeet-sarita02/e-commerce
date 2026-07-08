import { z } from 'zod';

export const updateOrderStatusSchema = z.object({
  body: z.object({
    status: z.enum(['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned', 'refunded']),
    note: z.string().optional(),
  }),
});

export const cancelOrderSchema = z.object({
  body: z.object({
    reason: z.string().optional(),
  }),
});

export const assignTrackingSchema = z.object({
  body: z.object({
    trackingNumber: z.string().min(1),
    shippingMethod: z.string().optional(),
  }),
});
