import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';

export class CmsService {
  async getBySlug(slug: string) {
    const page = await prisma.cmsPage.findUnique({ where: { slug, status: true } });
    if (!page) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Page not found');
    return page;
  }

  async getAll() {
    return prisma.cmsPage.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async create(data: { slug: string; title: string; content?: string; metaTitle?: string; metaDesc?: string; status?: boolean }) {
    return prisma.cmsPage.create({ data });
  }

  async update(id: string, data: Record<string, unknown>) {
    const page = await prisma.cmsPage.findUnique({ where: { id: Number(id) } });
    if (!page) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Page not found');
    return prisma.cmsPage.update({ where: { id: Number(id) }, data });
  }

  async delete(id: string) {
    const page = await prisma.cmsPage.findUnique({ where: { id: Number(id) } });
    if (!page) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Page not found');
    await prisma.cmsPage.delete({ where: { id: Number(id) } });
  }
}

export const cmsService = new CmsService();
