'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/shared/Loader';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';
import { Package, Heart, MapPin, Star } from 'lucide-react';

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: ordersData } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => clientApi.get('users/orders', { searchParams: { limit: 5 } }).json<any>(),
    enabled: isAuthenticated,
  });

  if (authLoading) return <PageLoader />;
  if (!user) return null;

  const orders = ordersData?.data || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">My Dashboard</h1>
      <p className="text-gray-500 mb-8">Welcome back, {user.name}!</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Link href={ROUTES.DASHBOARD_ORDERS}>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6 text-center">
              <Package className="h-8 w-8 mx-auto mb-2 text-primary-600" />
              <p className="text-2xl font-bold">{orders.length}</p>
              <p className="text-sm text-gray-500">Orders</p>
            </CardContent>
          </Card>
        </Link>
        <Link href={ROUTES.DASHBOARD_WISHLIST}>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6 text-center">
              <Heart className="h-8 w-8 mx-auto mb-2 text-red-500" />
              <p className="text-2xl font-bold">0</p>
              <p className="text-sm text-gray-500">Wishlist</p>
            </CardContent>
          </Card>
        </Link>
        <Link href={ROUTES.DASHBOARD_ADDRESSES}>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6 text-center">
              <MapPin className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">0</p>
              <p className="text-sm text-gray-500">Addresses</p>
            </CardContent>
          </Card>
        </Link>
        <Link href={ROUTES.DASHBOARD_REVIEWS}>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6 text-center">
              <Star className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
              <p className="text-2xl font-bold">0</p>
              <p className="text-sm text-gray-500">Reviews</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Orders</CardTitle>
          <Link href={ROUTES.DASHBOARD_ORDERS}>
            <Button variant="outline" size="sm">View All</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No orders yet.</p>
          ) : (
            <div className="space-y-4">
              {orders.map((order: any) => (
                <Link key={order.id} href={`${ROUTES.DASHBOARD_ORDERS}/${order.id}`} className="block">
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                    <div>
                      <p className="font-medium">{order.orderNumber}</p>
                      <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(order.total)}</p>
                      <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-800 capitalize">
                        {order.status}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
