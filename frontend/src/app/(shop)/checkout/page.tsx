'use client';

import { useSession } from 'next-auth/react';
import { useCartStore } from '@/stores/cart-store';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatCurrency, getImageUrl } from '@/lib/utils';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';
import { useMutation } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';

export default function CheckoutPage() {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const { items } = useCartStore();
  const router = useRouter();

  const [address, setAddress] = useState({
    fullName: session?.user?.name || '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });

  const subtotal = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

  const placeOrder = useMutation({
    mutationFn: () =>
      clientApi.post('checkout/place-order', {
        json: {
          shippingAddress: address,
          billingAddress: address,
          paymentMethod: 'cod',
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        },
      }).json(),
    onSuccess: () => {
      toast.success(t.checkout.orderPlaced);
      router.push('/dashboard/orders');
    },
    onError: () => toast.error(t.checkout.orderFailed),
  });

  if (!session) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyState
          title={t.checkout.signInToCheckout}
          description={t.checkout.signInDesc}
          actionLabel={t.checkout.signIn}
          actionHref={ROUTES.LOGIN}
        />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyState
          title={t.checkout.yourCartIsEmpty}
          actionLabel={t.checkout.startShopping}
          actionHref={ROUTES.PRODUCTS}
          icon={<ShoppingBag className="h-16 w-16" />}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="bg-gray-100 py-3">
        <div className="container mx-auto px-4">
          <Breadcrumb items={[
            { label: t.checkout.home, href: '/' },
            { label: t.cart.title, href: '/cart' },
            { label: t.checkout.title },
          ]} />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-8">{t.checkout.title}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Shipping Address */}
            <div className="border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6 uppercase">{t.checkout.shippingAddress}</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.fullName}</label>
                    <input
                      value={address.fullName}
                      onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                      className="w-full border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-yellow-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.phone}</label>
                    <input
                      value={address.phone}
                      onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                      className="w-full border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-yellow-400"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.addressLine}</label>
                  <input
                    value={address.line1}
                    onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                    className="w-full border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-yellow-400"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.city}</label>
                    <input
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      className="w-full border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-yellow-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.state}</label>
                    <input
                      value={address.state}
                      onChange={(e) => setAddress({ ...address, state: e.target.value })}
                      className="w-full border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-yellow-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.pincode}</label>
                    <input
                      value={address.pincode}
                      onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                      className="w-full border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-yellow-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6 uppercase">{t.checkout.orderItems}</h3>
              <div className="divide-y divide-gray-200">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="w-16 h-16 bg-gray-100 border shrink-0">
                      {item.product.images?.[0] && (
                        <img src={getImageUrl(item.product.images[0].url)} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm text-gray-900">{item.product.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{t.checkout.qty}: {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-sm text-gray-900">
                      {formatCurrency(Number(item.product.price) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6 uppercase">{t.checkout.orderSummary}</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm pb-3 border-b border-gray-200">
                  <span className="text-gray-500">{t.checkout.subtotal}</span>
                  <span className="font-semibold text-gray-900">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm pb-3 border-b border-gray-200">
                  <span className="text-gray-500">{t.checkout.shipping}</span>
                  <span className="text-gray-500">{t.checkout.free}</span>
                </div>
                <div className="flex justify-between text-sm pb-3 border-b border-gray-200">
                  <span className="text-gray-500">{t.checkout.payment}</span>
                  <span className="text-gray-900 font-medium">{t.checkout.cashOnDelivery}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-gray-900">{t.checkout.total}</span>
                  <span className="font-bold text-lg text-gray-900">{formatCurrency(subtotal)}</span>
                </div>
              </div>
              <button
                onClick={() => placeOrder.mutate()}
                disabled={placeOrder.isPending}
                className="w-full bg-yellow-400 text-gray-900 font-bold py-3 px-6 text-sm uppercase hover:bg-gray-900 hover:text-white transition-colors mt-6 disabled:opacity-50"
              >
                {placeOrder.isPending ? t.checkout.processing : t.checkout.placeOrder}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
