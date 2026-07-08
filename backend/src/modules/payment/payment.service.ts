import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';

export class PaymentService {
  async createPaymentOrder(userId: string, orderId: string, gateway = 'razorpay') {
    const order = await prisma.order.findFirst({ where: { id: Number(orderId), userId: Number(userId) } });
    if (!order) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Order not found');

    const payment = await prisma.payment.create({
      data: {
        orderId: Number(orderId),
        userId: Number(userId),
        gateway,
        amount: order.total,
        currency: 'INR',
        status: 'created',
      },
    });

    return payment;
  }

  async verifyPayment(data: {
    gatewayPaymentId: string;
    gatewayOrderId: string;
    signature: string;
    orderId: string;
  }) {
    const payment = await prisma.payment.findFirst({
      where: { orderId: Number(data.orderId), gatewayOrderId: data.gatewayOrderId },
    });
    if (!payment) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Payment not found');

    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'captured',
        gatewayPaymentId: data.gatewayPaymentId,
        gatewayResponse: JSON.stringify(data),
      },
    });

    await prisma.order.update({
      where: { id: Number(data.orderId) },
      data: { paymentStatus: 'paid', paidAmount: payment.amount },
    });

    return updatedPayment;
  }

  async handleWebhook(payload: Record<string, unknown>) {
    const event = payload.event as string;
    if (event === 'payment.captured') {
      const payloadData = payload.payload as Record<string, any> || {};
      const payment = payloadData.payment?.entity;
      if (payment) {
        await prisma.payment.updateMany({
          where: { gatewayOrderId: payment.order_id },
          data: {
            status: 'captured',
            gatewayPaymentId: payment.id,
            gatewayResponse: JSON.stringify(payload),
          },
        });
      }
    }
  }

  async refund(userId: string, paymentId: string, amount?: number, reason?: string) {
    const payment = await prisma.payment.findFirst({
      where: { id: Number(paymentId) },
    });
    if (!payment) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Payment not found');

    return prisma.payment.update({
      where: { id: Number(paymentId) },
      data: {
        status: 'refunded',
        refundAmount: amount || payment.amount,
        refundReason: reason,
      },
    });
  }
}

export const paymentService = new PaymentService();
