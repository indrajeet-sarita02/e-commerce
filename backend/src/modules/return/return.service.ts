import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';

export class ReturnService {
  async requestReturn(userId: string, data: { orderId: string; orderItemId: string; reason: string }) {
    const order = await prisma.order.findFirst({ where: { id: Number(data.orderId), userId: Number(userId) } });
    if (!order) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Order not found');
    if (order.status !== 'delivered') {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Order must be delivered to request return');
    }

    const existing = await prisma.return.findFirst({
      where: { orderItemId: Number(data.orderItemId) },
    });
    if (existing) throw new AppError(HTTP_STATUS.CONFLICT, 'Return already requested for this item');

    return prisma.return.create({
      data: {
        orderId: Number(data.orderId),
        orderItemId: Number(data.orderItemId),
        userId: Number(userId),
        reason: data.reason,
        status: 'requested',
      },
    });
  }

  async getAll() {
    return prisma.return.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        order: { select: { id: true, orderNumber: true } },
        orderItem: { select: { id: true, productName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id: string) {
    const ret = await prisma.return.findUnique({
      where: { id: Number(id) },
      include: {
        user: { select: { id: true, name: true, email: true } },
        order: { select: { id: true, orderNumber: true } },
        orderItem: { select: { id: true, productName: true } },
      },
    });
    if (!ret) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Return request not found');
    return ret;
  }

  async approve(id: string) {
    return prisma.return.update({ where: { id: Number(id) }, data: { status: 'approved' } });
  }

  async markPickedUp(id: string) {
    return prisma.return.update({ where: { id: Number(id) }, data: { status: 'picked_up' } });
  }

  async processRefund(id: string, refundAmount?: number) {
    return prisma.return.update({
      where: { id: Number(id) },
      data: {
        status: 'refunded',
        refundStatus: 'processed',
        refundAmount,
      },
    });
  }

  async reject(id: string, adminNote?: string) {
    return prisma.return.update({
      where: { id: Number(id) },
      data: { status: 'rejected', adminNote },
    });
  }
}

export const returnService = new ReturnService();
