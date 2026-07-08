import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';
import { generateSlug, ensureUniqueSlug } from '../../common/utils/slug';

export class CategoryService {
  async getAll() {
    const categories = await prisma.category.findMany({
      where: { status: true },
      orderBy: { sortOrder: 'asc' },
      include: { children: { where: { status: true }, orderBy: { sortOrder: 'asc' } } },
    });
    return categories.filter(c => !c.parentId);
  }

  async getBySlug(slug: string) {
    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        children: { where: { status: true }, orderBy: { sortOrder: 'asc' } },
        parent: true,
      },
    });
    if (!category) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Category not found');
    return category;
  }

  async create(data: {
    name: string; parentId?: string; description?: string; image?: string;
    metaTitle?: string; metaDesc?: string; sortOrder?: number; status?: boolean;
  }) {
    const slug = await ensureUniqueSlug(
      generateSlug(data.name),
      (s) => prisma.category.findUnique({ where: { slug: s } }).then(Boolean)
    );
    const { parentId, ...rest } = data;
    return prisma.category.create({
      data: { ...rest, slug, parentId: parentId ? Number(parentId) : undefined },
    });
  }

  async update(id: string, data: Record<string, unknown>) {
    const category = await prisma.category.findUnique({ where: { id: Number(id) } });
    if (!category) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Category not found');
    if (data.name && typeof data.name === 'string') {
      data.slug = generateSlug(data.name);
    }
    return prisma.category.update({ where: { id: Number(id) }, data });
  }

  async delete(id: string) {
    const category = await prisma.category.findUnique({ where: { id: Number(id) } });
    if (!category) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Category not found');
    await prisma.category.update({
      where: { id: Number(id) },
      data: { status: false },
    });
  }

  async toggleStatus(id: string) {
    const category = await prisma.category.findUnique({ where: { id: Number(id) } });
    if (!category) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Category not found');
    return prisma.category.update({
      where: { id: Number(id) },
      data: { status: !category.status },
    });
  }
}

export const categoryService = new CategoryService();
