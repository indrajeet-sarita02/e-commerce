'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { useSession } from 'next-auth/react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Gift } from 'lucide-react';

export default function LoyaltyPage() {
  const { data: session } = useSession();

  const { data, isLoading } = useQuery({
    queryKey: ['loyalty-points'],
    queryFn: () => clientApi.get('users/loyalty-points').json<any>(),
    enabled: !!session,
  });

  if (!session) return null;
  if (isLoading) return <PageLoader />;

  const points = data?.data;

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Dashboard', href: '/dashboard' }, { label: 'Loyalty Points' }]} />
      <h1 className="text-2xl font-bold mb-6">Loyalty Points</h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-primary-600" />
            Your Points Balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-primary-600">{points?.balance || 0}</p>
          <p className="text-sm text-gray-500 mt-2">Points available to redeem</p>
        </CardContent>
      </Card>
    </div>
  );
}
