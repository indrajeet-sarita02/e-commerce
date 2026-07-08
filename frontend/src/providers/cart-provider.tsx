'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import { clientApi } from '@/lib/api';
import { useCartStore } from '@/stores/cart-store';

function CartFetcher() {
  const { data: session } = useSession();
  const setItems = useCartStore((s) => s.setItems);

  const { data } = useQuery({
    queryKey: ['cart'],
    queryFn: () => clientApi.get('cart').json<any>(),
    enabled: !!session,
  });

  useEffect(() => {
    if (data?.data) setItems(data.data);
  }, [data, setItems]);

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
