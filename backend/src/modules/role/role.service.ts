import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS, MESSAGES } from '../../common/constants';
import { generateSlug } from '../../common/utils/slug';

export class RoleService {
  async getAll() {
    return prisma.role.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        _count: { select: { users: true, permissions: true } },
      },
    });
  }

  async getById(id: string) {
    const role = await prisma.role.findUnique({
      where: { id: Number(id) },
      include: {
        permissions: {
          include: { permission: true },
        },
        _count: { select: { users: true } },
      },
    });
    if (!role) throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.ROLE_NOT_FOUND);
    return {
      ...role,
      permissions: role.permissions.map((rp) => rp.permission),
    };
  }

  async create(data: { name: string; slug?: string; description?: string; userType?: string; isSystem?: boolean }) {
    const slug = data.slug || generateSlug(data.name);
    const existing = await prisma.role.findUnique({ where: { slug } });
    if (existing) throw new AppError(HTTP_STATUS.CONFLICT, 'Role slug already exists');

    return prisma.role.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        userType: (data.userType as any) || 'customer',
        isSystem: data.isSystem || false,
      },
    });
  }

  async update(id: string, data: { name?: string; description?: string; userType?: string }) {
    const role = await prisma.role.findUnique({ where: { id: Number(id) } });
    if (!role) throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.ROLE_NOT_FOUND);
    if (role.isSystem) throw new AppError(HTTP_STATUS.FORBIDDEN, 'Cannot modify system role');

    return prisma.role.update({ where: { id: Number(id) }, data });
  }

  async delete(id: string) {
    const role = await prisma.role.findUnique({ where: { id: Number(id) } });
    if (!role) throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.ROLE_NOT_FOUND);
    if (role.isSystem) throw new AppError(HTTP_STATUS.FORBIDDEN, 'Cannot delete system role');

    await prisma.rolePermission.deleteMany({ where: { roleId: Number(id) } });
    await prisma.roleAssignment.deleteMany({ where: { roleId: Number(id) } });
    await prisma.role.delete({ where: { id: Number(id) } });
  }

  async assignPermissions(roleId: string, permissionIds: string[]) {
    const role = await prisma.role.findUnique({ where: { id: Number(roleId) } });
    if (!role) throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.ROLE_NOT_FOUND);

    const existing = await prisma.permission.findMany({
      where: { id: { in: permissionIds.map(Number) } },
    });
    if (existing.length !== permissionIds.length) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, 'One or more permissions not found');
    }

    await prisma.rolePermission.deleteMany({ where: { roleId: Number(roleId) } });
    await prisma.rolePermission.createMany({
      data: permissionIds.map((permissionId) => ({ roleId: Number(roleId), permissionId: Number(permissionId) })),
    });

    return this.getById(roleId);
  }

  async getPermissions(roleId: string) {
    const role = await prisma.role.findUnique({ where: { id: Number(roleId) } });
    if (!role) throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.ROLE_NOT_FOUND);

    const rolePerms = await prisma.rolePermission.findMany({
      where: { roleId: Number(roleId) },
      include: { permission: true },
    });
    return rolePerms.map((rp) => rp.permission);
  }

  async assignToUser(userId: string, roleId: string) {
    const [user, role] = await Promise.all([
      prisma.user.findUnique({ where: { id: Number(userId) } }),
      prisma.role.findUnique({ where: { id: Number(roleId) } }),
    ]);
    if (!user) throw new AppError(HTTP_STATUS.NOT_FOUND, 'User not found');
    if (!role) throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.ROLE_NOT_FOUND);

    const existing = await prisma.roleAssignment.findUnique({
      where: { userId_roleId: { userId: Number(userId), roleId: Number(roleId) } },
    });
    if (existing) throw new AppError(HTTP_STATUS.CONFLICT, 'User already has this role');

    return prisma.roleAssignment.create({ data: { userId: Number(userId), roleId: Number(roleId) } });
  }

  async removeFromUser(userId: string, roleId: string) {
    const existing = await prisma.roleAssignment.findUnique({
      where: { userId_roleId: { userId: Number(userId), roleId: Number(roleId) } },
    });
    if (!existing) throw new AppError(HTTP_STATUS.NOT_FOUND, 'User does not have this role');

    await prisma.roleAssignment.delete({ where: { userId_roleId: { userId: Number(userId), roleId: Number(roleId) } } });
  }

  async getUserRoles(userId: string) {
    const userRoles = await prisma.roleAssignment.findMany({
      where: { userId: Number(userId) },
      include: { role: true },
    });
    return userRoles.map((ur) => ur.role);
  }

  async getAllUserRoles(userIds: string[]) {
    const userRoles = await prisma.roleAssignment.findMany({
      where: { userId: { in: userIds.map(Number) } },
      include: { role: true },
    });
    const map: Record<string, any[]> = {};
    for (const ur of userRoles) {
      const key = String(ur.userId);
      if (!map[key]) map[key] = [];
      map[key].push(ur.role);
    }
    return map;
  }
}

export const roleService = new RoleService();
