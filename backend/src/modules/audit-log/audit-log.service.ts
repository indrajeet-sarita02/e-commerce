import { prisma } from '../../lib/prisma';

export class AuditLogService {
  async getAll(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.auditLog.count(),
    ]);
    return { logs, total };
  }

  async getByEntity(entityType: string, entityId: string) {
    return prisma.auditLog.findMany({
      where: { entityType, entityId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: {
    userId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    oldValues?: string;
    newValues?: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    const { userId, ...rest } = data;
    return prisma.auditLog.create({
      data: {
        ...rest,
        ...(userId ? { userId: Number(userId) } : {}),
      },
    });
  }
}

export const auditLogService = new AuditLogService();
