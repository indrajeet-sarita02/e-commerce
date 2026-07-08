'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { useSession } from 'next-auth/react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { StarRating } from '@/components/review/StarRating';
import { formatDate } from '@/lib/utils';
import { Star } from 'lucide-react';

export default function ReviewsPage() {
  const { data: session } = useSession();

  const { data, isLoading } = useQuery({
    queryKey: ['my-reviews'],
    queryFn: () => clientApi.get('users/reviews').json<any>(),
    enabled: !!session,
  });

  const reviews = data?.data || [];

  if (!session) return null;
  if (isLoading) return <PageLoader />;

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Dashboard', href: '/dashboard' }, { label: 'Reviews' }]} />
      <h1 className="text-2xl font-bold mb-6">My Reviews</h1>

      {reviews.length === 0 ? (
        <EmptyState title="No reviews yet" description="Review your purchased products." icon={<Star className="h-16 w-16" />} />
      ) : (
        <div className="space-y-4">
          {reviews.map((review: any) => (
            <Card key={review.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium">{review.product?.name}</p>
                    <StarRating rating={review.rating} />
                  </div>
                  <span className="text-xs text-gray-500">{formatDate(review.createdAt)}</span>
                </div>
                {review.comment && <p className="text-sm text-gray-600">{review.comment}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
