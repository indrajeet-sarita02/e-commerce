import { prisma } from '../../lib/prisma';

export class LoyaltyService {
  async getBalance(userId: string) {
    const points = await prisma.loyaltyPoint.findMany({
      where: { userId: Number(userId) },
      orderBy: { createdAt: 'desc' },
    });
    const balance = points.reduce((sum, p) =>
      p.type === 'earned' ? sum + p.points : sum - p.points, 0
    );
    return { balance, history: points };
  }

  async getHistory(userId: string) {
    return prisma.loyaltyPoint.findMany({
      where: { userId: Number(userId) },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const loyaltyService = new LoyaltyService();
