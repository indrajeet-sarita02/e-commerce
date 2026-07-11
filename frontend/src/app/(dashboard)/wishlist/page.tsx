'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { useSession } from 'next-auth/react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { ProductGrid } from '@/components/product/ProductGrid';
import { EmptyState } from '@/components/shared/EmptyState';
import { Heart } from 'lucide-react';
import { toast } from 'sonner';

export default function WishlistPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => clientApi.get('users/wishlist').json<any>(),
    enabled: !!session,
  });

  const items = data?.data || [];

  if (!session) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyState title="Sign in to view your wishlist" actionLabel="Sign In" actionHref="/login" icon={<Heart className="h-16 w-16" />} />
      </div>
    );
  }

  if (isLoading) return <PageLoader />;

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Dashboard', href: '/dashboard' }, { label: 'Wishlist' }]} />
      <h1 className="text-2xl font-bold mb-6">My Wishlist</h1>
      {items.length === 0 ? (
        <EmptyState title="Your wishlist is empty" description="Save items you love to your wishlist." icon={<Heart className="h-16 w-16" />} actionLabel="Browse Products" actionHref="/products" />
      ) : (
        <ProductGrid products={items.map((i: any) => i.product)} />
      )}
    </div>
  );
}
