import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';

export class ReviewService {
  async getByProduct(productId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { productId: Number(productId), isApproved: true },
        include: { user: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.review.count({ where: { productId: Number(productId), isApproved: true } }),
    ]);
    return { reviews, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async create(productId: string, userId: string, data: { rating: number; title?: string; comment?: string; images?: string }) {
    const existing = await prisma.review.findUnique({
      where: { productId_userId: { productId: Number(productId), userId: Number(userId) } },
    });
    if (existing) {
      throw new AppError(HTTP_STATUS.CONFLICT, 'You have already reviewed this product');
    }
    return prisma.review.create({
      data: { productId: Number(productId), userId: Number(userId), ...data },
    });
  }

  async moderate(id: string, isApproved: boolean) {
    const review = await prisma.review.findUnique({ where: { id: Number(id) } });
    if (!review) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Review not found');
    return prisma.review.update({ where: { id: Number(id) }, data: { isApproved } });
  }

  async delete(id: string) {
    const review = await prisma.review.findUnique({ where: { id: Number(id) } });
    if (!review) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Review not found');
    await prisma.review.delete({ where: { id: Number(id) } });
  }
}

export const reviewService = new ReviewService();
