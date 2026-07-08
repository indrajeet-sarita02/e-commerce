'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { useSession } from 'next-auth/react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Plus } from 'lucide-react';

export default function AddressesPage() {
  const { data: session } = useSession();

  const { data, isLoading } = useQuery({
    queryKey: ['my-addresses'],
    queryFn: () => clientApi.get('users/addresses').json<any>(),
    enabled: !!session,
  });

  const addresses = data?.data || [];

  if (!session) return null;
  if (isLoading) return <PageLoader />;

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Dashboard', href: '/dashboard' }, { label: 'Addresses' }]} />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Addresses</h1>
        <Button>
          <Plus className="h-4 w-4 mr-1" /> Add Address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          title="No addresses saved"
          description="Add an address for faster checkout."
          icon={<MapPin className="h-16 w-16" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr: any) => (
            <Card key={addr.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold">{addr.fullName}</p>
                    <p className="text-sm text-gray-500">{addr.phone}</p>
                  </div>
                  {addr.isDefault && <Badge variant="secondary">Default</Badge>}
                </div>
                <p className="text-sm text-gray-600">
                  {addr.line1}
                  {addr.line2 && `, ${addr.line2}`}
                  <br />
                  {addr.city}, {addr.state} - {addr.pincode}
                </p>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm">Edit</Button>
                  <Button variant="outline" size="sm" className="text-red-600">Delete</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
