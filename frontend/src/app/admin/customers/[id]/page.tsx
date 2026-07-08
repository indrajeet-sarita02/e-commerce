'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { formatCurrency, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState } from 'react';

export default function AdminCustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = params.id as string;

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customer', id],
    queryFn: () => clientApi.get(`admin/customers/${id}`).json<any>(),
  });

  const { data: ordersData } = useQuery({
    queryKey: ['admin-customer-orders', id],
    queryFn: () => clientApi.get(`admin/customers/${id}/orders`).json<any>(),
  });

  const { data: addressesData } = useQuery({
    queryKey: ['admin-customer-addresses', id],
    queryFn: () => clientApi.get(`admin/customers/${id}/addresses`).json<any>(),
  });

  const [newStatus, setNewStatus] = useState('');

  const updateStatus = useMutation({
    mutationFn: (status: string) => clientApi.patch(`admin/customers/${id}/status`, { json: { status } }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-customer', id] });
      toast.success('Customer status updated');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update'),
  });

  if (isLoading) return <PageLoader />;
  const customer = data?.data;
  if (!customer) return <div className="text-center py-20">Customer not found</div>;

  const orders = ordersData?.data || [];
  const addresses = addressesData?.data || [];

  return (
    <div>
      <Breadcrumb items={[
        { label: 'Admin', href: '/admin/dashboard' },
        { label: 'Customers', href: '/admin/customers' },
        { label: customer.name },
      ]} />

      <h1 className="text-2xl font-bold mb-6">{customer.name}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader><CardTitle>Contact Info</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Email: {customer.email}</p>
            <p>Phone: {customer.phone || 'N/A'}</p>
            <p>Joined: {formatDate(customer.createdAt)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Account Status</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Badge variant={customer.status === 'active' ? 'success' : 'destructive'}>
              {customer.status}
            </Badge>
            <div className="flex gap-2">
              <Select value={newStatus} onValueChange={(v) => { setNewStatus(v); updateStatus.mutate(v); }}>
                <SelectTrigger className="w-32"><SelectValue placeholder="Change status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Stats</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Total Orders: {orders.length}</p>
            <p>Email Verified: {customer.emailVerified ? 'Yes' : 'No'}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader><CardTitle>Addresses</CardTitle></CardHeader>
        <CardContent>
          {addresses.length === 0 ? (
            <p className="text-gray-500 text-sm">No addresses saved.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((addr: any) => (
                <div key={addr.id} className="border rounded-lg p-4 text-sm">
                  <p className="font-medium">{addr.fullName}</p>
                  <p className="text-gray-500">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                  <p className="text-gray-500">{addr.city}, {addr.state} - {addr.pincode}</p>
                  <p className="text-gray-500">{addr.phone}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent Orders</CardTitle></CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-gray-500 text-sm">No orders yet.</p>
          ) : (
            <div className="space-y-2">
              {orders.slice(0, 10).map((order: any) => (
                <div key={order.id} className="flex items-center justify-between border rounded-lg p-3 text-sm">
                  <div>
                    <p className="font-medium">{order.orderNumber}</p>
                    <p className="text-gray-500">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(Number(order.total))}</p>
                    <Badge variant={order.status === 'delivered' ? 'success' : 'info'}>{order.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
