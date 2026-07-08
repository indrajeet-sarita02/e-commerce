import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';
import { generateSlug } from '../../common/utils/slug';
import { getPrismaQuery } from '../../common/utils/pagination';
import { PaginationParams } from '../../common/types';

export class ProductService {
  async getAll(params: PaginationParams, filters: Record<string, unknown>) {
    const where: Prisma.ProductWhereInput = { deletedAt: null };

    if (filters.status) {
      where.status = filters.status as string;
    } else if (!filters._admin) {
      where.status = 'active';
    }
    if (filters.category_id) where.categoryId = Number(filters.category_id as string);
    if (filters.brand_id) where.brandId = Number(filters.brand_id as string);
    if (filters.min_price || filters.max_price) {
      where.price = {};
      if (filters.min_price) where.price.gte = parseFloat(filters.min_price as string);
      if (filters.max_price) where.price.lte = parseFloat(filters.max_price as string);
    }
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search as string } },
        { description: { contains: filters.search as string } },
      ];
    }
    if (filters.is_featured === 'true') {
      where.isFeatured = true;
    }
    if (filters.in_stock === 'true') {
      where.inventory = { stock: { gt: 0 } };
    }

    const prismaQuery = getPrismaQuery(params);
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          images: { where: { isPrimary: true }, take: 1 },
          inventory: { select: { stock: true } },
          _count: { select: { reviews: true } },
        },
        ...prismaQuery,
      }),
      prisma.product.count({ where }),
    ]);

    return { products, total };
  }

  async getById(id: string) {
    const product = await prisma.product.findFirst({
      where: { id: Number(id), deletedAt: null },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { sortOrder: 'asc' } },
        inventory: true,
      },
    });
    if (!product) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Product not found');
    return product;
  }

  async getBySlug(slug: string) {
    const product = await prisma.product.findFirst({
      where: { slug, deletedAt: null },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: { where: { status: true } },
        inventory: true,
        reviews: {
          where: { isApproved: true },
          include: { user: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });
    if (!product) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Product not found');
    return product;
  }

  async getRelated(slug: string) {
    const product = await prisma.product.findFirst({
      where: { slug, deletedAt: null },
      select: { categoryId: true, id: true },
    });
    if (!product) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Product not found');

    return prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        deletedAt: null,
        status: 'active',
      },
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        inventory: { select: { stock: true } },
      },
      take: 8,
    });
  }

  async create(data: Record<string, unknown>, userId: string) {
    const slug = generateSlug(data.name as string);
    const { categoryId, brandId, price, discount, taxRate, weight, ...rest } = data;
    return prisma.product.create({
      data: {
        ...rest as any,
        slug,
        price: Number(price),
        discount: Number(discount || 0),
        taxRate: Number(taxRate || 0),
        weight: weight ? Number(weight) : undefined,
        createdBy: Number(userId),
        category: { connect: { id: Number(categoryId as string) } },
        ...(brandId ? { brand: { connect: { id: Number(brandId as string) } } } : {}),
        inventory: {
          create: { stock: 0 },
        },
      },
      include: {
        category: true,
        brand: true,
        inventory: true,
      },
    });
  }

  async update(id: string, data: Record<string, unknown>) {
    const product = await prisma.product.findFirst({
      where: { id: Number(id), deletedAt: null },
    });
    if (!product) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Product not found');

    if (data.name && typeof data.name === 'string') {
      data.slug = generateSlug(data.name);
    }

    return prisma.product.update({
      where: { id: Number(id) },
      data,
      include: {
        category: true,
        brand: true,
        inventory: true,
        images: true,
      },
    });
  }

  async delete(id: string) {
    const product = await prisma.product.findFirst({
      where: { id: Number(id), deletedAt: null },
    });
    if (!product) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Product not found');
    await prisma.product.update({
      where: { id: Number(id) },
      data: { deletedAt: new Date() },
    });
  }

  async toggleStatus(id: string) {
    const product = await prisma.product.findFirst({
      where: { id: Number(id), deletedAt: null },
    });
    if (!product) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Product not found');
    const newStatus = product.status === 'active' ? 'inactive' : 'active';
    return prisma.product.update({
      where: { id: Number(id) },
      data: { status: newStatus },
    });
  }

  async duplicate(id: string, userId: string) {
    const product = await prisma.product.findFirst({
      where: { id: Number(id), deletedAt: null },
      include: { images: true, variants: true },
    });
    if (!product) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Product not found');

    const { id: _id, slug: _slug, createdAt: _c, updatedAt: _u, deletedAt: _d, images, variants, ...data } = product;
    const newSlug = generateSlug(`${product.name}-copy`);

    return prisma.product.create({
      data: {
        ...data,
        name: `${product.name} (Copy)`,
        slug: newSlug,
        sku: `${product.sku}-CPY`,
        createdBy: Number(userId),
        inventory: { create: { stock: 0 } },
      },
    });
  }

  async addImage(productId: string, url: string, altText?: string, isPrimary?: boolean) {
    if (isPrimary) {
      await prisma.productImage.updateMany({
        where: { productId: Number(productId), isPrimary: true },
        data: { isPrimary: false },
      });
    }
    return prisma.productImage.create({
      data: { productId: Number(productId), url, altText, isPrimary: isPrimary || false },
    });
  }

  async deleteImage(imageId: string) {
    const image = await prisma.productImage.findUnique({ where: { id: Number(imageId) } });
    if (!image) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Image not found');
    await prisma.productImage.delete({ where: { id: Number(imageId) } });
  }

  async reorderImages(productId: string, imageIds: string[]) {
    await prisma.$transaction(
      imageIds.map((id, index) =>
        prisma.productImage.update({
          where: { id: Number(id) },
          data: { sortOrder: index },
        })
      )
    );
  }
}

export const productService = new ProductService();
