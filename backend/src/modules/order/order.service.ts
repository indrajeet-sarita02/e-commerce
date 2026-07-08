import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';
import { getPrismaQuery } from '../../common/utils/pagination';

export class OrderService {
  async getAll(page: number, limit: number, status?: string) {
    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const prismaQuery = getPrismaQuery({ page, limit, sort: 'created_at', order: 'desc' });
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
          items: true,
        },
        ...prismaQuery,
      }),
      prisma.order.count({ where }),
    ]);

    return { orders, total };
  }

  async getById(id: string) {
    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        items: true,
        statusHistory: { orderBy: { createdAt: 'desc' } },
        payments: true,
        shippingAddress: true,
        billingAddress: true,
      },
    });
    if (!order) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Order not found');
    return order;
  }

  async updateStatus(id: string, status: string, note?: string, changedBy?: string) {
    const order = await prisma.order.findUnique({ where: { id: Number(id) } });
    if (!order) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Order not found');

    const timestampMap: Record<string, string> = {
      confirmed: 'confirmedAt',
      packed: 'packedAt',
      shipped: 'shippedAt', delivered: 'deliveredAt',
      cancelled: 'cancelledAt',
    };
    const timestampField = timestampMap[status];

    const updateData: Record<string, unknown> = { status };
    if (timestampField) {
      updateData[timestampField] = new Date();
    }
    if (status === 'cancelled') {
      updateData.cancelledReason = note;
    }

    await prisma.$transaction([
      prisma.order.update({ where: { id: Number(id) }, data: updateData }),
      prisma.orderStatusHistory.create({
        data: {
          orderId: Number(id),
          fromStatus: order.status,
          toStatus: status,
          ...(changedBy !== undefined ? { changedBy: Number(changedBy) } : {}),
          note,
        },
      }),
    ]);

    return this.getById(id);
  }

  async cancelOrder(id: string, userId: string, reason?: string, isAdmin = false) {
    const order = await prisma.order.findUnique({ where: { id: Number(id) } });
    if (!order) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Order not found');

    if (!isAdmin && order.userId !== Number(userId)) {
      throw new AppError(HTTP_STATUS.FORBIDDEN, 'Not authorized');
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Order cannot be cancelled');
    }

    return this.updateStatus(id, 'cancelled', reason, userId);
  }

  async getTimeline(id: string) {
    const history = await prisma.orderStatusHistory.findMany({
      where: { orderId: Number(id) },
      orderBy: { createdAt: 'asc' },
    });
    return history;
  }

  async assignTracking(id: string, trackingNumber: string, shippingMethod?: string) {
    const order = await prisma.order.findUnique({ where: { id: Number(id) } });
    if (!order) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Order not found');
    return prisma.order.update({
      where: { id: Number(id) },
      data: { trackingNumber, shippingMethod, status: 'shipped', shippedAt: new Date() },
    });
  }
}

export const orderService = new OrderService();
