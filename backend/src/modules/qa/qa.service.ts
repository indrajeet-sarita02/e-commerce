import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';

export class QaService {
  async getByProduct(productId: string) {
    return prisma.productQa.findMany({
      where: { productId: Number(productId), status: 'published' },
      include: {
        user: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(productId: string, userId: string, question: string) {
    return prisma.productQa.create({
      data: { productId: Number(productId), userId: Number(userId), question },
    });
  }

  async answer(id: string, answer: string, answeredBy: string) {
    const qa = await prisma.productQa.findUnique({ where: { id: Number(id) } });
    if (!qa) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Q&A not found');
    return prisma.productQa.update({
      where: { id: Number(id) },
      data: { answer, answeredBy: Number(answeredBy), status: 'published' },
    });
  }

  async moderate(id: string, status: 'published' | 'rejected') {
    const qa = await prisma.productQa.findUnique({ where: { id: Number(id) } });
    if (!qa) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Q&A not found');
    return prisma.productQa.update({ where: { id: Number(id) }, data: { status } });
  }

  async delete(id: string) {
    const qa = await prisma.productQa.findUnique({ where: { id: Number(id) } });
    if (!qa) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Q&A not found');
    await prisma.productQa.delete({ where: { id: Number(id) } });
  }
}

export const qaService = new QaService();
