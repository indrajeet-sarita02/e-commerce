import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';

export class NewsletterService {
  async subscribe(email: string) {
    const existing = await prisma.notification.findFirst({
      where: { type: 'promotion', body: email },
    });
    if (existing) {
      throw new AppError(HTTP_STATUS.CONFLICT, 'Email already subscribed');
    }
    await prisma.notification.create({
      data: {
        type: 'promotion',
        channel: 'email',
        title: 'Newsletter Subscription',
        body: email,
        sentAt: new Date(),
      },
    });
  }
}

export const newsletterService = new NewsletterService();
