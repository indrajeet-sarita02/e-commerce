import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';
import { nanoid } from 'nanoid';

export class CheckoutService {
  async getSummary(userId: string) {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: Number(userId), savedForLater: false },
      include: {
        product: { select: { id: true, name: true, price: true, discount: true, taxRate: true } },
        variant: { select: { id: true, price: true } },
      },
    });

    if (!cartItems.length) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Cart is empty');
    }

    let subtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;

    const items = cartItems.map((item) => {
      const price = Number(item.variant?.price || item.product.price);
      const discountAmount = (price * Number(item.product.discount)) / 100;
      const taxAmount = ((price - discountAmount) * Number(item.product.taxRate)) / 100;
      const itemTotal = (price - discountAmount + taxAmount) * item.quantity;

      subtotal += price * item.quantity;
      totalDiscount += discountAmount * item.quantity;
      totalTax += taxAmount * item.quantity;

      return {
        productId: item.productId,
        variantId: item.variantId,
        productName: item.product.name,
        quantity: item.quantity,
        unitPrice: Number(price),
        discount: Number(discountAmount),
        tax: Number(taxAmount),
        total: Number(itemTotal),
      };
    });

    const shippingCharge = subtotal > 500 ? 0 : 49;
    const total = subtotal - totalDiscount + totalTax + shippingCharge;

    const addresses = await prisma.address.findMany({
      where: { userId: Number(userId) },
      orderBy: { isDefault: 'desc' },
    });

    return {
      items,
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(totalDiscount.toFixed(2)),
      tax: Number(totalTax.toFixed(2)),
      shippingCharge,
      total: Number(total.toFixed(2)),
      addresses,
    };
  }

  async placeOrder(
    userId: string,
    data: {
      shippingAddressId: string;
      billingAddressId: string;
      paymentMethod: string;
      couponCode?: string;
      deliveryNotes?: string;
    }
  ) {
    const summary = await this.getSummary(userId);

    const orderNumber = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${nanoid(8).toUpperCase()}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: Number(userId),
        status: 'pending',
        subtotal: summary.subtotal,
        discount: summary.discount,
        tax: summary.tax,
        shippingCharge: summary.shippingCharge,
        total: summary.total,
        paidAmount: data.paymentMethod === 'cod' ? 0 : summary.total,
        paymentStatus: data.paymentMethod === 'cod' ? 'pending' : 'pending',
        paymentMethod: data.paymentMethod as 'cod' | 'card' | 'upi' | 'wallet' | 'net_banking',
        shippingAddressId: Number(data.shippingAddressId),
        billingAddressId: Number(data.billingAddressId),
        deliveryNotes: data.deliveryNotes,
        placedAt: new Date(),
        items: {
          create: summary.items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            productName: item.productName,
            productSku: '',
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
            tax: item.tax,
            total: item.total,
          })),
        },
        statusHistory: {
          create: {
            fromStatus: 'pending',
            toStatus: 'pending',
            note: 'Order placed',
          },
        },
      },
      include: { items: true },
    });

    await prisma.cartItem.deleteMany({ where: { userId: Number(userId), savedForLater: false } });

    return order;
  }
}

export const checkoutService = new CheckoutService();
