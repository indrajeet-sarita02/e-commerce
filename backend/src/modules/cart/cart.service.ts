import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';

export class CartService {
  async getCart(userId: string) {
    const items = await prisma.cartItem.findMany({
      where: { userId: Number(userId), savedForLater: false },
      include: {
        product: {
          select: {
            id: true, name: true, slug: true, price: true, discount: true,
            images: { where: { isPrimary: true }, take: 1, select: { url: true } },
            inventory: { select: { stock: true } },
          },
        },
        variant: {
          select: { id: true, sku: true, attributes: true, price: true, stock: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return items;
  }

  async addItem(userId: string, productId: string, quantity: number, variantId?: string) {
    const product = await prisma.product.findFirst({
      where: { id: Number(productId), deletedAt: null, status: 'active' },
    });
    if (!product) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Product not found');

    if (variantId) {
      const variant = await prisma.productVariant.findUnique({ where: { id: Number(variantId) } });
      if (!variant || !variant.status) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Variant not found');
    }

    let existing: any = null;
    if (variantId) {
      existing = await prisma.cartItem.findUnique({
        where: { userId_productId_variantId: { userId: Number(userId), productId: Number(productId), variantId: Number(variantId) } },
      });
    } else {
      existing = await prisma.cartItem.findFirst({
        where: { userId: Number(userId), productId: Number(productId), variantId: null },
      });
    }

    if (existing) {
      return prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
      });
    }

    return prisma.cartItem.create({
      data: { userId: Number(userId), productId: Number(productId), variantId: variantId ? Number(variantId) : null, quantity },
    });
  }

  async updateItemQuantity(userId: string, itemId: string, quantity: number) {
    const item = await prisma.cartItem.findFirst({ where: { id: Number(itemId), userId: Number(userId) } });
    if (!item) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Cart item not found');
    return prisma.cartItem.update({ where: { id: Number(itemId) }, data: { quantity } });
  }

  async removeItem(userId: string, itemId: string) {
    const item = await prisma.cartItem.findFirst({ where: { id: Number(itemId), userId: Number(userId) } });
    if (!item) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Cart item not found');
    await prisma.cartItem.delete({ where: { id: Number(itemId) } });
  }

  async toggleSaveForLater(userId: string, itemId: string) {
    const item = await prisma.cartItem.findFirst({ where: { id: Number(itemId), userId: Number(userId) } });
    if (!item) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Cart item not found');
    return prisma.cartItem.update({
      where: { id: Number(itemId) },
      data: { savedForLater: !item.savedForLater },
    });
  }

  async getSavedItems(userId: string) {
    return prisma.cartItem.findMany({
      where: { userId: Number(userId), savedForLater: true },
      include: {
        product: { select: { id: true, name: true, slug: true, price: true, discount: true } },
      },
    });
  }

  async moveToCart(userId: string, itemId: string) {
    const item = await prisma.cartItem.findFirst({ where: { id: Number(itemId), userId: Number(userId), savedForLater: true } });
    if (!item) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Saved item not found');
    return prisma.cartItem.update({ where: { id: Number(itemId) }, data: { savedForLater: false } });
  }

  async clearCart(userId: string) {
    await prisma.cartItem.deleteMany({ where: { userId: Number(userId), savedForLater: false } });
  }

  async applyCoupon(userId: string, code: string) {
    const coupon = await prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.status) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalid coupon code');
    }
    if (coupon.expiresAt < new Date()) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Coupon has expired');
    }
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Coupon usage limit exceeded');
    }
    return coupon;
  }
}

export const cartService = new CartService();
