import { useMutation } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { useCartStore } from '@/stores/cart-store';
import { toast } from 'sonner';
import type { CartItem } from '@/types/order';

export function useAddToCart() {
  const openDrawer = useCartStore((s) => s.openDrawer);
  const addItem = useCartStore((s) => s.addItem);

  return useMutation({
    mutationFn: (data: { productId: number; variantId?: number; quantity?: number; product?: any }) => {
      const item: CartItem = {
        id: Date.now(),
        userId: 0,
        productId: data.productId,
        variantId: data.variantId,
        quantity: data.quantity || 1,
        savedForLater: false,
        product: data.product || {} as any,
      };
      addItem(item);
      return Promise.resolve(item);
    },
    onSuccess: () => {
      openDrawer();
      toast.success('Added to cart');
    },
  });
}

export function useUpdateCartItem() {
  const updateQuantity = useCartStore((s) => s.updateQuantity);

  return useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) => {
      updateQuantity(id, quantity);
      return Promise.resolve({});
    },
  });
}

export function useRemoveCartItem() {
  const removeItem = useCartStore((s) => s.removeItem);

  return useMutation({
    mutationFn: (id: number) => {
      removeItem(id);
      return Promise.resolve({});
    },
    onSuccess: () => toast.success('Item removed from cart'),
  });
}

export function useApplyCoupon() {
  return useMutation({
    mutationFn: (code: string) =>
      clientApi.post('cart/apply-coupon', { json: { code } }).json(),
    onSuccess: () => toast.success('Coupon applied'),
    onError: () => toast.error('Invalid coupon'),
  });
}
