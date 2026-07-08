import { prisma } from '../../lib/prisma';

export class OfferService {
  async getActive() {
    const now = new Date();
    return prisma.banner.findMany({
      where: {
        type: 'offer',
        status: true,
        startsAt: { lte: now },
        expiresAt: { gte: now },
      },
      orderBy: { sortOrder: 'asc' },
    });
  }
}

export const offerService = new OfferService();
