import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';
import { generateSlug } from '../../common/utils/slug';

export class BlogService {
  async getPublished(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where: { status: 'published' },
        include: { author: { select: { id: true, name: true, avatar: true } } },
        orderBy: { publishedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.blogPost.count({ where: { status: 'published' } }),
    ]);
    return { posts, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getBySlug(slug: string) {
    const post = await prisma.blogPost.findUnique({
      where: { slug, status: 'published' },
      include: { author: { select: { id: true, name: true, avatar: true } } },
    });
    if (!post) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Blog post not found');
    return post;
  }

  async create(data: Record<string, unknown>, authorId: string) {
    const slug = generateSlug(data.title as string);
    return prisma.blogPost.create({
      data: {
        ...data as any,
        slug,
        authorId: Number(authorId),
        publishedAt: data.status === 'published' ? new Date() : null,
      },
    });
  }

  async update(id: string, data: Record<string, unknown>) {
    const post = await prisma.blogPost.findUnique({ where: { id: Number(id) } });
    if (!post) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Blog post not found');

    const updateData: Record<string, unknown> = { ...data };
    if (data.title) updateData.slug = generateSlug(data.title as string);
    if (data.status === 'published' && post.status !== 'published') {
      updateData.publishedAt = new Date();
    }

    return prisma.blogPost.update({ where: { id: Number(id) }, data: updateData });
  }

  async delete(id: string) {
    const post = await prisma.blogPost.findUnique({ where: { id: Number(id) } });
    if (!post) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Blog post not found');
    await prisma.blogPost.delete({ where: { id: Number(id) } });
  }

  async toggleStatus(id: string, status: 'draft' | 'published' | 'archived') {
    const post = await prisma.blogPost.findUnique({ where: { id: Number(id) } });
    if (!post) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Blog post not found');

    const updateData: Record<string, unknown> = { status };
    if (status === 'published' && !post.publishedAt) {
      updateData.publishedAt = new Date();
    }
    return prisma.blogPost.update({ where: { id: Number(id) }, data: updateData });
  }
}

export const blogService = new BlogService();
