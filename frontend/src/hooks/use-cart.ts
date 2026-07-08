import { useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { useCartStore } from '@/stores/cart-store';
import { toast } from 'sonner';

export function useAddToCart() {
  const queryClient = useQueryClient();
  const openDrawer = useCartStore((s) => s.openDrawer);

  return useMutation({
    mutationFn: (data: { productId: number; variantId?: number; quantity?: number }) =>
      clientApi.post('cart/items', { json: data }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      openDrawer();
      toast.success('Added to cart');
    },
    onError: () => toast.error('Failed to add to cart'),
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) =>
      clientApi.patch(`cart/items/${id}`, { json: { quantity } }).json(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => clientApi.delete(`cart/items/${id}`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Item removed from cart');
    },
  });
}

export function useApplyCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => clientApi.post('cart/apply-coupon', { json: { code } }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Coupon applied');
    },
    onError: () => toast.error('Invalid coupon'),
  });
}
