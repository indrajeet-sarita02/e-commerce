import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';

export class CouponService {
  async getAll() {
    return prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
      include: { creator: { select: { id: true, name: true } } },
    });
  }

  async getById(id: string) {
    const coupon = await prisma.coupon.findUnique({ where: { id: Number(id) } });
    if (!coupon) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Coupon not found');
    return coupon;
  }

  async create(data: Record<string, unknown>, userId: string) {
    return prisma.coupon.create({
      data: {
        ...data as any,
        startsAt: new Date(data.startsAt as string),
        expiresAt: new Date(data.expiresAt as string),
        createdBy: Number(userId),
      },
    });
  }

  async update(id: string, data: Record<string, unknown>) {
    const coupon = await prisma.coupon.findUnique({ where: { id: Number(id) } });
    if (!coupon) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Coupon not found');

    const updateData: Record<string, unknown> = { ...data };
    if (data.startsAt) updateData.startsAt = new Date(data.startsAt as string);
    if (data.expiresAt) updateData.expiresAt = new Date(data.expiresAt as string);

    return prisma.coupon.update({ where: { id: Number(id) }, data: updateData });
  }

  async delete(id: string) {
    const coupon = await prisma.coupon.findUnique({ where: { id: Number(id) } });
    if (!coupon) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Coupon not found');
    await prisma.coupon.delete({ where: { id: Number(id) } });
  }

  async validate(code: string, cartTotal?: number) {
    const coupon = await prisma.coupon.findUnique({ where: { code } });
    if (!coupon) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Coupon not found');
    if (!coupon.status) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Coupon is inactive');
    if (coupon.expiresAt < new Date()) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Coupon has expired');
    if (coupon.startsAt > new Date()) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Coupon is not yet active');
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Coupon usage limit exceeded');
    }
    if (cartTotal && Number(coupon.minPurchase) > cartTotal) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, `Minimum purchase of ${coupon.minPurchase} required`);
    }
    return coupon;
  }
}

export const couponService = new CouponService();
