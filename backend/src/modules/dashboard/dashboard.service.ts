import { prisma } from '../../lib/prisma';

export class DashboardService {
  async getStats() {
    const [
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue,
      lowStockItems,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'customer' } }),
      prisma.product.count({ where: { deletedAt: null, status: 'active' } }),
      prisma.order.count(),
      prisma.order.aggregate({ _sum: { total: true }, where: { paymentStatus: 'paid' } }),
      prisma.inventory.count({
        where: {
          stock: { lte: prisma.inventory.fields.lowStockThreshold },
        },
      }),
    ]);

    return {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: Number((totalRevenue._sum.total || 0).toFixed(2)),
      lowStockItems,
    };
  }

  async getRecentOrders() {
    return prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: { take: 3 },
      },
    });
  }

  async getRevenueChart(days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const orders = await prisma.order.findMany({
      where: {
        placedAt: { gte: startDate },
        paymentStatus: 'paid',
      },
      select: { total: true, placedAt: true },
      orderBy: { placedAt: 'asc' },
    });

    const dailyRevenue: Record<string, number> = {};
    orders.forEach((order) => {
      const date = order.placedAt?.toISOString().slice(0, 10) || '';
      dailyRevenue[date] = (dailyRevenue[date] || 0) + Number(order.total);
    });

    return Object.entries(dailyRevenue).map(([date, revenue]) => ({
      date,
      revenue: Number(revenue.toFixed(2)),
    }));
  }

  async getLowStock() {
    return prisma.inventory.findMany({
      where: {
        stock: { lte: prisma.inventory.fields.lowStockThreshold },
      },
      include: {
        product: { select: { id: true, name: true, slug: true, sku: true } },
      },
      orderBy: { stock: 'asc' },
    });
  }
}

export const dashboardService = new DashboardService();
