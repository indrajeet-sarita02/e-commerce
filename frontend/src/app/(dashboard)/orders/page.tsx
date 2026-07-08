'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { useSession } from 'next-auth/react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ORDER_STATUS } from '@/lib/constants';
import Link from 'next/link';
import { Package } from 'lucide-react';

export default function OrdersPage() {
  const { data: session } = useSession();

  const { data, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => clientApi.get('users/orders').json<any>(),
    enabled: !!session,
  });

  const orders = data?.data || [];

  if (!session) return null;
  if (isLoading) return <PageLoader />;

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Dashboard', href: '/dashboard' }, { label: 'Orders' }]} />
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="Start shopping to see your orders here."
          actionLabel="Browse Products"
          actionHref="/products"
          icon={<Package className="h-16 w-16" />}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <Link key={order.id} href={`/dashboard/orders/${order.id}`}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="font-semibold">{order.orderNumber}</p>
                      <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-lg">{formatCurrency(order.total)}</p>
                      <Badge variant={order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'destructive' : 'info'}>
                        {ORDER_STATUS[order.status] || order.status}
                      </Badge>
                    </div>
                  </div>
                  {order.items && (
                    <div className="flex gap-2">
                      {order.items.slice(0, 4).map((item: any) => (
                        <div key={item.id} className="w-12 h-12 bg-gray-100 rounded overflow-hidden">
                          {item.imageUrl && <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />}
                        </div>
                      ))}
                      {order.items.length > 4 && (
                        <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-xs text-gray-500">
                          +{order.items.length - 4}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
