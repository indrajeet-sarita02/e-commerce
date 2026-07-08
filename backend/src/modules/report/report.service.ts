import { prisma } from '../../lib/prisma';

export class ReportService {
  async sales(startDate?: string, endDate?: string) {
    const where: Record<string, unknown> = {
      paymentStatus: 'paid',
    };
    if (startDate || endDate) {
      where.placedAt = {};
      if (startDate) (where.placedAt as Record<string, unknown>).gte = new Date(startDate);
      if (endDate) (where.placedAt as Record<string, unknown>).lte = new Date(endDate);
    }

    const orders = await prisma.order.findMany({ where });
    const totalSales = orders.reduce((sum, o) => sum + Number(o.total), 0);
    const totalOrders = orders.length;

    return { totalSales: Number(totalSales.toFixed(2)), totalOrders, averageOrderValue: totalOrders ? Number((totalSales / totalOrders).toFixed(2)) : 0 };
  }

  async revenue(startDate?: string, endDate?: string) {
    const where: Record<string, unknown> = { paymentStatus: 'paid' };
    if (startDate || endDate) {
      where.placedAt = {};
      if (startDate) (where.placedAt as Record<string, unknown>).gte = new Date(startDate);
      if (endDate) (where.placedAt as Record<string, unknown>).lte = new Date(endDate);
    }

    const orders = await prisma.order.findMany({ where });
    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total), 0);
    const totalTax = orders.reduce((sum, o) => sum + Number(o.tax), 0);
    const totalShipping = orders.reduce((sum, o) => sum + Number(o.shippingCharge), 0);

    return { totalRevenue: Number(totalRevenue.toFixed(2)), totalTax: Number(totalTax.toFixed(2)), totalShipping: Number(totalShipping.toFixed(2)) };
  }

  async topProducts(limit = 10) {
    const items = await prisma.orderItem.groupBy({
      by: ['productId', 'productName'],
      _sum: { quantity: true, total: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });
    return items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      totalSold: item._sum.quantity || 0,
      totalRevenue: Number((item._sum.total || 0).toFixed(2)),
    }));
  }
}

export const reportService = new ReportService();
