'use client';

import { useSession } from 'next-auth/react';
import { useCartStore } from '@/stores/cart-store';
import { useRemoveCartItem, useUpdateCartItem, useApplyCoupon } from '@/hooks/use-cart';
import { EmptyState } from '@/components/shared/EmptyState';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { X, Minus, Plus, ShoppingBag } from 'lucide-react';
import { formatCurrency, getImageUrl } from '@/lib/utils';
import Link from 'next/link';
import { useState } from 'react';
import { ROUTES } from '@/lib/constants';
import { useTranslation } from '@/hooks/use-translation';

export default function CartPage() {
  const { t } = useTranslation();
  const { items, updateQuantity, removeItem } = useCartStore();
  const { data: session } = useSession();
  const removeCartItem = useRemoveCartItem();
  const updateCartItem = useUpdateCartItem();
  const applyCoupon = useApplyCoupon();
  const [couponCode, setCouponCode] = useState('');

  const subtotal = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Breadcrumb items={[{ label: t.cart.home, href: '/' }, { label: t.cart.title }]} />
        <EmptyState
          title={t.cart.yourCartIsEmpty}
          description={t.cart.cartEmptyDesc}
          actionLabel={t.cart.startShopping}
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
          <Breadcrumb items={[{ label: t.cart.home, href: '/' }, { label: t.cart.title }]} />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-8">{t.cart.title}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items - Table Layout */}
          <div className="lg:col-span-2">
            <div className="w-full overflow-x-auto">
              <table className="w-full border border-gray-200">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">{t.cart.images}</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">{t.cart.product}</th>
                    <th className="text-center py-4 px-4 text-sm font-semibold text-gray-700">{t.cart.unitPrice}</th>
                    <th className="text-center py-4 px-4 text-sm font-semibold text-gray-700">{t.cart.qty}</th>
                    <th className="text-center py-4 px-4 text-sm font-semibold text-gray-700">{t.cart.total}</th>
                    <th className="text-center py-4 px-4 text-sm font-semibold text-gray-700">{t.cart.remove}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="w-20 h-20 bg-gray-100 border">
                          {item.product.images?.[0] ? (
                            <img src={getImageUrl(item.product.images[0].url)} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="flex items-center justify-center h-full text-gray-400 text-xs">{t.cart.noImg}</div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Link href={`/product/${item.product.slug}`} className="text-sm font-medium text-gray-900 hover:text-yellow-500">
                          {item.product.name}
                        </Link>
                      </td>
                      <td className="py-4 px-4 text-center text-sm font-semibold text-gray-700">
                        {formatCurrency(Number(item.product.price))}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center border border-gray-300 w-fit mx-auto">
                          <button
                            className="px-2.5 py-2 hover:bg-gray-100 transition-colors"
                            onClick={() => {
                              if (item.quantity > 1) {
                                updateQuantity(item.id, item.quantity - 1);
                                updateCartItem.mutate({ id: Number(item.id), quantity: item.quantity - 1 });
                              }
                            }}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <input
                            type="text"
                            value={item.quantity}
                            readOnly
                            className="w-12 text-center border-x border-gray-300 py-2 text-sm outline-none"
                          />
                          <button
                            className="px-2.5 py-2 hover:bg-gray-100 transition-colors"
                            onClick={() => {
                              updateQuantity(item.id, item.quantity + 1);
                              updateCartItem.mutate({ id: Number(item.id), quantity: item.quantity + 1 });
                            }}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center text-sm font-bold text-gray-900">
                        {formatCurrency(Number(item.product.price) * item.quantity)}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button
                          className="text-gray-400 hover:text-red-500 transition-colors"
                          onClick={() => {
                            removeItem(item.id);
                            removeCartItem.mutate(Number(item.id));
                          }}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Coupon */}
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <div className="flex gap-0">
                <input
                  type="text"
                  placeholder={t.cart.couponCode}
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="border border-gray-300 px-4 py-2.5 text-sm outline-none w-48 focus:border-yellow-400"
                />
                <button
                  onClick={() => applyCoupon.mutate(couponCode)}
                  className="bg-gray-900 text-white px-6 py-2.5 text-sm font-semibold uppercase hover:bg-gray-800 transition-colors"
                >
                  {t.cart.applyCoupon}
                </button>
              </div>
            </div>
          </div>

          {/* Cart Totals */}
          <div>
            <div className="border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 uppercase">{t.cart.cartTotals}</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm pb-3 border-b border-gray-200">
                  <span className="text-gray-500">{t.cart.subtotal}</span>
                  <span className="font-semibold text-gray-900">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm pb-3 border-b border-gray-200">
                  <span className="text-gray-500">{t.cart.total}</span>
                  <span className="font-bold text-lg text-gray-900">{formatCurrency(subtotal)}</span>
                </div>
              </div>

              {session ? (
                <Link href={ROUTES.CHECKOUT}>
                  <button className="w-full bg-yellow-400 text-gray-900 font-bold py-3 px-6 text-sm uppercase hover:bg-gray-900 hover:text-white transition-colors mt-4">
                    {t.cart.proceedToCheckout}
                  </button>
                </Link>
              ) : (
                <Link href={ROUTES.LOGIN}>
                  <button className="w-full bg-yellow-400 text-gray-900 font-bold py-3 px-6 text-sm uppercase hover:bg-gray-900 hover:text-white transition-colors mt-4">
                    {t.cart.signInToCheckout}
                  </button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
