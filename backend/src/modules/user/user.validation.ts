import { z } from 'zod';

export const createAddressSchema = z.object({
  body: z.object({
    label: z.string().max(50).optional(),
    fullName: z.string().min(2).max(255),
    phone: z.string().max(20),
    line1: z.string().max(255),
    line2: z.string().max(255).optional(),
    city: z.string().max(100),
    state: z.string().max(100),
    pincode: z.string().max(20),
    country: z.string().max(100).optional(),
    isDefault: z.boolean().optional(),
    lat: z.number().optional(),
    lng: z.number().optional(),
  }),
});

export const updateAddressSchema = z.object({
  body: z.object({
    label: z.string().max(50).optional(),
    fullName: z.string().min(2).max(255).optional(),
    phone: z.string().max(20).optional(),
    line1: z.string().max(255).optional(),
    line2: z.string().max(255).optional(),
    city: z.string().max(100).optional(),
    state: z.string().max(100).optional(),
    pincode: z.string().max(20).optional(),
    country: z.string().max(100).optional(),
    isDefault: z.boolean().optional(),
    lat: z.number().optional(),
    lng: z.number().optional(),
  }),
});

export const addWishlistSchema = z.object({
  body: z.object({
    productId: z.coerce.string(),
    variantId: z.coerce.string().optional(),
  }),
});
