import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';

export class UserService {
  async getAddresses(userId: string) {
    return prisma.address.findMany({
      where: { userId: Number(userId) },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createAddress(userId: string, data: {
    label?: string; fullName: string; phone: string; line1: string; line2?: string;
    city: string; state: string; pincode: string; country?: string; isDefault?: boolean;
    lat?: number; lng?: number;
  }) {
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId: Number(userId), isDefault: true },
        data: { isDefault: false },
      });
    }
    return prisma.address.create({
      data: { ...data, userId: Number(userId), country: data.country || 'India' },
    });
  }

  async updateAddress(userId: string, addressId: string, data: Record<string, unknown>) {
    const address = await prisma.address.findFirst({
      where: { id: Number(addressId), userId: Number(userId) },
    });
    if (!address) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Address not found');

    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId: Number(userId), isDefault: true },
        data: { isDefault: false },
      });
    }
    return prisma.address.update({ where: { id: Number(addressId) }, data });
  }

  async deleteAddress(userId: string, addressId: string) {
    const address = await prisma.address.findFirst({
      where: { id: Number(addressId), userId: Number(userId) },
    });
    if (!address) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Address not found');
    await prisma.address.delete({ where: { id: Number(addressId) } });
  }

  async setDefaultAddress(userId: string, addressId: string) {
    const address = await prisma.address.findFirst({
      where: { id: Number(addressId), userId: Number(userId) },
    });
    if (!address) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Address not found');

    await prisma.address.updateMany({
      where: { userId: Number(userId), isDefault: true },
      data: { isDefault: false },
    });
    return prisma.address.update({
      where: { id: Number(addressId) },
      data: { isDefault: true },
    });
  }

  async getWishlist(userId: string) {
    return prisma.wishlistItem.findMany({
      where: { userId: Number(userId) },
      include: {
        product: {
          select: { id: true, name: true, slug: true, price: true, discount: true, status: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addToWishlist(userId: string, productId: string, variantId?: string) {
    let existing: any = null;
    if (variantId) {
      existing = await prisma.wishlistItem.findUnique({
        where: { userId_productId_variantId: { userId: Number(userId), productId: Number(productId), variantId: Number(variantId) } },
      });
    } else {
      existing = await prisma.wishlistItem.findFirst({
        where: { userId: Number(userId), productId: Number(productId), variantId: null },
      });
    }
    if (existing) return existing;
    return prisma.wishlistItem.create({
      data: { userId: Number(userId), productId: Number(productId), variantId: variantId ? Number(variantId) : undefined },
    });
  }

  async removeFromWishlist(userId: string, productId: string) {
    const item = await prisma.wishlistItem.findFirst({
      where: { userId: Number(userId), productId: Number(productId) },
    });
    if (!item) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Wishlist item not found');
    await prisma.wishlistItem.delete({ where: { id: item.id } });
  }

  async getUserOrders(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId: Number(userId) },
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where: { userId: Number(userId) } }),
    ]);
    return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getOrderDetail(userId: string, orderId: string) {
    const order = await prisma.order.findFirst({
      where: { id: Number(orderId), userId: Number(userId) },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'desc' } },
        payments: true,
      },
    });
    if (!order) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Order not found');
    return order;
  }

  async getUserReviews(userId: string) {
    return prisma.review.findMany({
      where: { userId: Number(userId) },
      include: { product: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLoyaltyPoints(userId: string) {
    const points = await prisma.loyaltyPoint.findMany({
      where: { userId: Number(userId) },
      orderBy: { createdAt: 'desc' },
    });
    const balance = points.reduce((sum, p) =>
      p.type === 'earned' ? sum + p.points : sum - p.points, 0
    );
    return { balance, history: points };
  }

  async getGiftCards(userId?: string) {
    return prisma.giftCard.findMany({
      where: userId ? { recipientEmail: (await prisma.user.findUnique({ where: { id: Number(userId) } }))?.email } : {},
      orderBy: { createdAt: 'desc' },
    });
  }

  async redeemGiftCard(userId: string, code: string) {
    const card = await prisma.giftCard.findUnique({ where: { code } });
    if (!card || card.status !== 'active') {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalid or expired gift card');
    }
    if (card.expiresAt && card.expiresAt < new Date()) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Gift card has expired');
    }
    return card;
  }
}

export const userService = new UserService();
