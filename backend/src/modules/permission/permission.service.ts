import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS, MESSAGES } from '../../common/constants';

export class PermissionService {
  async getAll() {
    return prisma.permission.findMany({
      orderBy: [{ group: 'asc' }, { name: 'asc' }],
    });
  }

  async getByGroup() {
    const permissions = await prisma.permission.findMany({
      orderBy: [{ group: 'asc' }, { name: 'asc' }],
    });
    const grouped: Record<string, typeof permissions> = {};
    for (const perm of permissions) {
      if (!grouped[perm.group]) grouped[perm.group] = [];
      grouped[perm.group].push(perm);
    }
    return grouped;
  }

  async getById(id: string) {
    const permission = await prisma.permission.findUnique({ where: { id: Number(id) } });
    if (!permission) throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.PERMISSION_NOT_FOUND);
    return permission;
  }

  async create(data: { name: string; slug: string; group: string; description?: string }) {
    const existing = await prisma.permission.findUnique({ where: { slug: data.slug } });
    if (existing) throw new AppError(HTTP_STATUS.CONFLICT, 'Permission slug already exists');

    return prisma.permission.create({ data });
  }

  async update(id: string, data: { name?: string; description?: string }) {
    const permission = await prisma.permission.findUnique({ where: { id: Number(id) } });
    if (!permission) throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.PERMISSION_NOT_FOUND);

    return prisma.permission.update({ where: { id: Number(id) }, data });
  }

  async delete(id: string) {
    const permission = await prisma.permission.findUnique({ where: { id: Number(id) } });
    if (!permission) throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.PERMISSION_NOT_FOUND);

    await prisma.rolePermission.deleteMany({ where: { permissionId: Number(id) } });
    await prisma.permission.delete({ where: { id: Number(id) } });
  }
}

export const permissionService = new PermissionService();
