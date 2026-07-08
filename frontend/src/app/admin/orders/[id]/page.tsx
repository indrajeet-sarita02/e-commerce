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
import { ORDER_STATUS, ORDER_STATUS_COLORS } from '@/lib/constants';
import { toast } from 'sonner';

const STATUS_FLOW = ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = params.id as string;

  const { data, isLoading } = useQuery({
    queryKey: ['admin-order', id],
    queryFn: () => clientApi.get(`orders/${id}`).json<any>(),
  });

  const updateStatus = useMutation({
    mutationFn: (status: string) => clientApi.patch(`orders/${id}/status`, { json: { status } }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-order', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Order status updated');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update'),
  });

  const cancelOrder = useMutation({
    mutationFn: () => clientApi.post(`orders/${id}/cancel`, { json: { reason: 'Admin cancelled' } }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-order', id] });
      toast.success('Order cancelled');
    },
  });

  if (isLoading) return <PageLoader />;
  const order = data?.data;
  if (!order) return <div className="text-center py-20">Order not found</div>;

  const currentIndex = STATUS_FLOW.indexOf(order.status);

  return (
    <div>
      <Breadcrumb items={[
        { label: 'Admin', href: '/admin/dashboard' },
        { label: 'Orders', href: '/admin/orders' },
        { label: order.orderNumber },
      ]} />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
          <p className="text-gray-500">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <span className={`px-3 py-1 rounded text-sm font-medium ${ORDER_STATUS_COLORS[order.status] || ''}`}>
          {ORDER_STATUS[order.status] || order.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader><CardTitle>Customer</CardTitle></CardHeader>
          <CardContent>
            <p className="font-medium">{order.user?.name || `User #${order.userId}`}</p>
            {order.user?.email && <p className="text-sm text-gray-500">{order.user.email}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Payment</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-1 text-sm">
              <p>Method: {order.paymentMethod || 'N/A'}</p>
              <p>Status: <Badge variant={order.paymentStatus === 'paid' ? 'success' : 'warning'}>{order.paymentStatus}</Badge></p>
              <p>Paid: {formatCurrency(Number(order.paidAmount))}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Shipping</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1">
            {order.shippingAddress && (
              <>
                <p>{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.line1}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                <p>{order.shippingAddress.phone}</p>
              </>
            )}
            {order.trackingNumber && <p className="mt-2">Tracking: {order.trackingNumber}</p>}
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader><CardTitle>Order Items</CardTitle></CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-2 font-medium">Product</th>
                <th className="pb-2 font-medium">SKU</th>
                <th className="pb-2 font-medium">Qty</th>
                <th className="pb-2 font-medium text-right">Price</th>
                <th className="pb-2 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items?.map((item: any) => (
                <tr key={item.id} className="border-b">
                  <td className="py-2">{item.productName}</td>
                  <td className="py-2 text-gray-500">{item.productSku}</td>
                  <td className="py-2">{item.quantity}</td>
                  <td className="py-2 text-right">{formatCurrency(Number(item.unitPrice))}</td>
                  <td className="py-2 text-right font-medium">{formatCurrency(Number(item.total))}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} className="pt-2 text-right text-gray-500">Subtotal</td>
                <td className="pt-2 text-right">{formatCurrency(Number(order.subtotal))}</td>
              </tr>
              {Number(order.discount) > 0 && (
                <tr>
                  <td colSpan={4} className="text-right text-gray-500">Discount</td>
                  <td className="text-right text-green-600">-{formatCurrency(Number(order.discount))}</td>
                </tr>
              )}
              {Number(order.shippingCharge) > 0 && (
                <tr>
                  <td colSpan={4} className="text-right text-gray-500">Shipping</td>
                  <td className="text-right">{formatCurrency(Number(order.shippingCharge))}</td>
                </tr>
              )}
              <tr className="font-bold">
                <td colSpan={4} className="pt-2 text-right">Total</td>
                <td className="pt-2 text-right">{formatCurrency(Number(order.total))}</td>
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader><CardTitle>Status Timeline</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {STATUS_FLOW.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                  i <= currentIndex ? 'bg-primary-100 text-primary-800' : 'bg-gray-100 text-gray-400'
                }`}>
                  {ORDER_STATUS[s] || s}
                </span>
                {i < STATUS_FLOW.length - 1 && (
                  <div className={`h-0.5 w-8 ${i < currentIndex ? 'bg-primary-500' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader><CardTitle>Update Status</CardTitle></CardHeader>
        <CardContent>
          <div className="flex gap-2 flex-wrap">
            {STATUS_FLOW.map((s) => {
              if (s === order.status) return null;
              return (
                <Button
                  key={s}
                  variant="outline"
                  size="sm"
                  onClick={() => updateStatus.mutate(s)}
                  loading={updateStatus.isPending}
                >
                  Mark as {ORDER_STATUS[s] || s}
                </Button>
              );
            })}
            {order.status !== 'cancelled' && order.status !== 'delivered' && (
              <Button
                variant="outline"
                size="sm"
                className="text-red-600"
                onClick={() => cancelOrder.mutate()}
                loading={cancelOrder.isPending}
              >
                Cancel Order
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
