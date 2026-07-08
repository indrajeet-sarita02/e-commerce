import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';
import { nanoid } from 'nanoid';

export class GiftCardService {
  async create(data: {
    initialBalance: number;
    senderEmail?: string;
    recipientEmail?: string;
    message?: string;
  }) {
    const code = `GIFT-${nanoid(8).toUpperCase()}`;
    return prisma.giftCard.create({
      data: {
        code,
        balance: data.initialBalance,
        initialBalance: data.initialBalance,
        senderEmail: data.senderEmail,
        recipientEmail: data.recipientEmail,
        message: data.message,
      },
    });
  }

  async redeem(code: string) {
    const card = await prisma.giftCard.findUnique({ where: { code } });
    if (!card || card.status !== 'active') {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalid or expired gift card');
    }
    if (card.expiresAt && card.expiresAt < new Date()) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Gift card has expired');
    }
    return card;
  }

  async checkBalance(code: string) {
    const card = await prisma.giftCard.findUnique({ where: { code } });
    if (!card) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Gift card not found');
    return { code: card.code, balance: card.balance, status: card.status };
  }
}

export const giftCardService = new GiftCardService();
