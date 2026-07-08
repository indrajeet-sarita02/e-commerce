import { z } from 'zod';

export const checkoutSchema = z.object({
  body: z.object({
    shippingAddressId: z.coerce.string(),
    billingAddressId: z.coerce.string(),
    paymentMethod: z.enum(['cod', 'card', 'upi', 'wallet', 'net_banking']),
    couponCode: z.string().optional(),
    deliveryNotes: z.string().optional(),
  }),
});
