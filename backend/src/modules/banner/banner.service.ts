import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';

export class BannerService {
  async getActive(type?: string) {
    const now = new Date();
    const where: Record<string, unknown> = {
      status: true,
      startsAt: { lte: now },
      expiresAt: { gte: now },
    };
    if (type) where.type = type;
    return prisma.banner.findMany({ where, orderBy: { sortOrder: 'asc' } });
  }

  async create(data: Record<string, unknown>) {
    return prisma.banner.create({
      data: {
        ...data as any,
        startsAt: new Date(data.startsAt as string),
        expiresAt: new Date(data.expiresAt as string),
      },
    });
  }

  async update(id: string, data: Record<string, unknown>) {
    const banner = await prisma.banner.findUnique({ where: { id: Number(id) } });
    if (!banner) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Banner not found');

    const updateData: Record<string, unknown> = { ...data };
    if (data.startsAt) updateData.startsAt = new Date(data.startsAt as string);
    if (data.expiresAt) updateData.expiresAt = new Date(data.expiresAt as string);

    return prisma.banner.update({ where: { id: Number(id) }, data: updateData });
  }

  async delete(id: string) {
    const banner = await prisma.banner.findUnique({ where: { id: Number(id) } });
    if (!banner) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Banner not found');
    await prisma.banner.delete({ where: { id: Number(id) } });
  }

  async toggleStatus(id: string) {
    const banner = await prisma.banner.findUnique({ where: { id: Number(id) } });
    if (!banner) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Banner not found');
    return prisma.banner.update({ where: { id: Number(id) }, data: { status: !banner.status } });
  }
}

export const bannerService = new BannerService();
