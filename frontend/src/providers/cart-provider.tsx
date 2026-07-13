'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, type ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import { clientApi } from '@/lib/api';
import { useCartStore } from '@/stores/cart-store';

function CartFetcher() {
  const { data: session } = useSession();
  const setItems = useCartStore((s) => s.setItems);
  const localItems = useCartStore((s) => s.items);
  const synced = useRef(false);

  const { data } = useQuery({
    queryKey: ['cart'],
    queryFn: () => clientApi.get('cart').json<any>(),
    enabled: !!session,
  });

  useEffect(() => {
    if (data?.data && Array.isArray(data.data) && !synced.current) {
      synced.current = true;
      const serverIds = new Set(data.data.map((i: any) => `${i.productId}-${i.variantId || ''}`));
      const merged = [
        ...data.data,
        ...localItems.filter(
          (li) => !serverIds.has(`${li.productId}-${li.variantId || ''}`)
        ),
      ];
      setItems(merged);
    }
  }, [data, localItems, setItems]);

  useEffect(() => {
    if (!session) synced.current = false;
  }, [session]);

  return null;
}

export function CartProvider({ children }: { children: ReactNode }) {
  return (
    <>
      <CartFetcher />
      {children}
    </>
  );
}
