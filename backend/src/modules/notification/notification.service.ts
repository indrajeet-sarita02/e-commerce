import { prisma } from '../../lib/prisma';

export class NotificationService {
  async getUserNotifications(userId: string) {
    return prisma.notification.findMany({
      where: { userId: Number(userId) },
      orderBy: { sentAt: 'desc' },
      take: 50,
    });
  }

  async markAsRead(userId: string, notificationId: string) {
    return prisma.notification.updateMany({
      where: { id: Number(notificationId), userId: Number(userId) },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId: Number(userId), isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async sendBroadcast(data: {
    type: string;
    channel: string;
    title: string;
    body?: string;
    metadata?: string;
  }) {
    return prisma.notification.create({
      data: {
        type: data.type,
        channel: data.channel,
        title: data.title,
        body: data.body,
        metadata: data.metadata,
        sentAt: new Date(),
      },
    });
  }

  async getSettings(userId: string) {
    return prisma.notification.findMany({
      where: { userId: Number(userId) },
      select: { type: true, channel: true },
      distinct: ['type', 'channel'],
    });
  }
}

export const notificationService = new NotificationService();
