import { z } from 'zod';

export const createRoleSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    slug: z.string().min(2).max(100).optional(),
    description: z.string().optional(),
    userType: z.enum(['admin_user', 'customer', 'vendor', 'delivery']).default('customer'),
    isSystem: z.boolean().default(false),
  }),
});

export const updateRoleSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    description: z.string().optional(),
    userType: z.enum(['admin_user', 'customer', 'vendor', 'delivery']).optional(),
  }),
});

export const assignRoleSchema = z.object({
  body: z.object({
    userId: z.coerce.string(),
    roleId: z.coerce.string(),
  }),
});

export const assignPermissionSchema = z.object({
  body: z.object({
    permissionIds: z.array(z.coerce.string()).min(1),
  }),
});
