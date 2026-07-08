import { z } from 'zod';

export const createPaymentOrderSchema = z.object({
  body: z.object({
    orderId: z.coerce.string(),
    gateway: z.string().optional(),
  }),
});

export const verifyPaymentSchema = z.object({
  body: z.object({
    gatewayPaymentId: z.string(),
    gatewayOrderId: z.string(),
    signature: z.string(),
    orderId: z.coerce.string(),
  }),
});

export const refundSchema = z.object({
  body: z.object({
    amount: z.number().positive().optional(),
    reason: z.string().optional(),
  }),
});
