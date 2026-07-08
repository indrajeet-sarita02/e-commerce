import { prisma } from '../../lib/prisma';

export class SearchService {
  async search(query: string, filters: Record<string, unknown>) {
    const where: Record<string, unknown> = {
      deletedAt: null,
      status: 'active',
      OR: [
        { name: { contains: query } },
        { description: { contains: query } },
      ],
    };

    if (filters.category_id) where.categoryId = filters.category_id;
    if (filters.brand_id) where.brandId = filters.brand_id;
    if (filters.min_price || filters.max_price) {
      where.price = {};
      if (filters.min_price) (where.price as Record<string, unknown>).gte = parseFloat(filters.min_price as string);
      if (filters.max_price) (where.price as Record<string, unknown>).lte = parseFloat(filters.max_price as string);
    }
    if (filters.in_stock === 'true') {
      where.inventory = { stock: { gt: 0 } };
    }

    const page = parseInt(filters.page as string) || 1;
    const limit = Math.min(100, parseInt(filters.limit as string) || 20);
    const skip = (page - 1) * limit;
    const sortField = (filters.sort as string) || 'createdAt';
    const sortOrder = (filters.order as string) || 'desc';

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { where: { isPrimary: true }, take: 1, select: { url: true } },
          inventory: { select: { stock: true } },
        },
        skip,
        take: limit,
        orderBy: { [sortField]: sortOrder },
      }),
      prisma.product.count({ where }),
    ]);

    return { products, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async suggestions(query: string) {
    const products = await prisma.product.findMany({
      where: {
        deletedAt: null,
        status: 'active',
        name: { contains: query },
      },
      select: { id: true, name: true, slug: true },
      take: 10,
    });

    const categories = await prisma.category.findMany({
      where: {
        status: true,
        name: { contains: query },
      },
      select: { id: true, name: true, slug: true },
      take: 5,
    });

    return { products, categories };
  }
}

export const searchService = new SearchService();
