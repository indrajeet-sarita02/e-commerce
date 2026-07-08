import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(255),
    sku: z.string().min(3).max(100),
    description: z.string().optional(),
    shortDesc: z.string().max(500).optional(),
    categoryId: z.coerce.string(),
    brandId: z.coerce.string().optional(),
    price: z.number().positive(),
    discount: z.number().min(0).max(100).default(0),
    taxRate: z.number().min(0).default(0),
    weight: z.number().positive().optional(),
    dimensions: z.string().optional(),
    isFeatured: z.boolean().default(false),
    status: z.enum(['active', 'inactive', 'draft']).default('draft'),
    metaTitle: z.string().max(255).optional(),
    metaDesc: z.string().optional(),
  }),
});

export const updateProductSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(255).optional(),
    sku: z.string().min(3).max(100).optional(),
    description: z.string().optional(),
    shortDesc: z.string().max(500).optional(),
    categoryId: z.coerce.string().optional(),
    brandId: z.coerce.string().nullable().optional(),
    price: z.number().positive().optional(),
    discount: z.number().min(0).max(100).optional(),
    taxRate: z.number().min(0).optional(),
    weight: z.number().positive().optional(),
    dimensions: z.string().optional(),
    isFeatured: z.boolean().optional(),
    status: z.enum(['active', 'inactive', 'draft']).optional(),
    metaTitle: z.string().max(255).optional(),
    metaDesc: z.string().optional(),
  }),
});

export const productQuerySchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    sort: z.string().optional(),
    order: z.enum(['asc', 'desc']).optional(),
    category_id: z.string().optional(),
    brand_id: z.string().optional(),
    min_price: z.string().optional(),
    max_price: z.string().optional(),
    rating: z.string().optional(),
    in_stock: z.string().optional(),
    search: z.string().optional(),
    status: z.string().optional(),
  }),
});
