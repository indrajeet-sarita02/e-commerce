'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { StatCard } from '@/components/admin/StatCard';
import { PageLoader } from '@/components/shared/Loader';
import { DollarSign, ShoppingCart, Users, TrendingUp, Package, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

export default function AdminDashboardPage() {
  const { data: statsData, isLoading: statsLoading, isError: statsError } = useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: () => clientApi.get('dashboard/stats').json<any>(),
    retry: false,
  });

  const { data: recentOrdersData } = useQuery({
    queryKey: ['admin-dashboard-recent-orders'],
    queryFn: () => clientApi.get('dashboard/recent-orders').json<any>(),
    retry: false,
  });

  const { data: lowStockData } = useQuery({
    queryKey: ['admin-dashboard-low-stock'],
    queryFn: () => clientApi.get('dashboard/low-stock').json<any>(),
    retry: false,
  });

  if (statsLoading) return <PageLoader />;

  const stats = statsData?.data || {};
  const recentOrders = recentOrdersData?.data || [];
  const lowStock = lowStockData?.data || [];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Revenue" value={formatCurrency(Number(stats.totalRevenue || 0))} icon={DollarSign} description="All time" />
        <StatCard title="Total Orders" value={stats.totalOrders || 0} icon={ShoppingCart} />
        <StatCard title="Customers" value={stats.totalCustomers || 0} icon={Users} />
        <StatCard title="Products" value={stats.totalProducts || 0} icon={Package} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <Link href="/admin/orders" className="text-sm text-primary-600 hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((order: any) => (
                  <Link key={order.id} href={`/admin/orders/${order.id}`} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 text-sm">
                    <div>
                      <p className="font-medium">{order.orderNumber}</p>
                      <p className="text-gray-500 text-xs">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(Number(order.total))}</p>
                      <Badge variant={order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'destructive' : 'info'}>
                        {order.status}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Low Stock Alerts</CardTitle>
            <Link href="/admin/inventory" className="text-sm text-primary-600 hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            {lowStock.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">All products are well stocked</p>
            ) : (
              <div className="space-y-3">
                {lowStock.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg text-sm">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                      <div>
                        <p className="font-medium">{item.product?.name}</p>
                        <p className="text-gray-500 text-xs">SKU: {item.product?.sku}</p>
                      </div>
                    </div>
                    <Badge variant="destructive">{item.stock} left</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
