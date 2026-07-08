import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';
import { generateSlug, ensureUniqueSlug } from '../../common/utils/slug';

export class BrandService {
  async getAll() {
    return prisma.brand.findMany({
      where: { status: true },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { products: true } } },
    });
  }

  async getBySlug(slug: string) {
    const brand = await prisma.brand.findUnique({
      where: { slug },
      include: { _count: { select: { products: true } } },
    });
    if (!brand) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Brand not found');
    return brand;
  }

  async create(data: { name: string; logo?: string; description?: string; status?: boolean }) {
    const slug = await ensureUniqueSlug(
      generateSlug(data.name),
      (s) => prisma.brand.findUnique({ where: { slug: s } }).then(Boolean)
    );
    return prisma.brand.create({ data: { ...data, slug } });
  }

  async update(id: string, data: Record<string, unknown>) {
    const brand = await prisma.brand.findUnique({ where: { id: Number(id) } });
    if (!brand) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Brand not found');
    if (data.name && typeof data.name === 'string') {
      data.slug = generateSlug(data.name);
    }
    return prisma.brand.update({ where: { id: Number(id) }, data });
  }

  async delete(id: string) {
    const brand = await prisma.brand.findUnique({ where: { id: Number(id) } });
    if (!brand) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Brand not found');
    await prisma.brand.update({ where: { id: Number(id) }, data: { status: false } });
  }
}

export const brandService = new BrandService();
