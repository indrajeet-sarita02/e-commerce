import { z } from 'zod';

export const createCouponSchema = z.object({
  body: z.object({
    code: z.string().min(3).max(50),
    description: z.string().optional(),
    type: z.enum(['percentage', 'fixed']),
    value: z.number().positive(),
    minPurchase: z.number().default(0),
    maxDiscount: z.number().optional(),
    usageLimit: z.number().int().optional(),
    perUserLimit: z.number().int().default(1),
    appliesTo: z.enum(['all', 'category', 'product', 'brand']).default('all'),
    appliesValue: z.coerce.string().optional(),
    startsAt: z.string(),
    expiresAt: z.string(),
    status: z.boolean().default(true),
  }),
});

export const updateCouponSchema = z.object({
  body: z.object({
    code: z.string().min(3).max(50).optional(),
    description: z.string().optional(),
    type: z.enum(['percentage', 'fixed']).optional(),
    value: z.number().positive().optional(),
    minPurchase: z.number().optional(),
    maxDiscount: z.number().optional(),
    usageLimit: z.number().int().optional(),
    perUserLimit: z.number().int().optional(),
    appliesTo: z.enum(['all', 'category', 'product', 'brand']).optional(),
    appliesValue: z.coerce.string().nullable().optional(),
    startsAt: z.string().optional(),
    expiresAt: z.string().optional(),
    status: z.boolean().optional(),
  }),
});

export const validateCouponSchema = z.object({
  body: z.object({
    code: z.string().min(1),
    cartTotal: z.number().positive().optional(),
  }),
});
