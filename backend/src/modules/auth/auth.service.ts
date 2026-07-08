import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS, MESSAGES } from '../../common/constants';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../common/utils/jwt';
import { JwtPayload } from '../../common/types';

async function loadUserPermissions(userId: string): Promise<string[]> {
  const userRoles = await prisma.roleAssignment.findMany({
    where: { userId: Number(userId) },
    include: {
      role: {
        include: {
          permissions: { include: { permission: true } },
        },
      },
    },
  });
  const slugs = new Set<string>();
  for (const ur of userRoles) {
    for (const rp of ur.role.permissions) {
      slugs.add(rp.permission.slug);
    }
  }
  return Array.from(slugs);
}

function buildPayload(user: { id: number; role: any; userType: any }): JwtPayload {
  return { userId: String(user.id), role: user.role, userType: user.userType, permissions: [] };
}

export class AuthService {
  async register(data: { name: string; email: string; password: string; phone?: string }) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new AppError(HTTP_STATUS.CONFLICT, 'Email already registered');
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: hashedPassword,
      },
      select: { id: true, name: true, email: true, phone: true, role: true, userType: true, createdAt: true },
    });

    const customerRole = await prisma.role.findUnique({ where: { slug: 'customer' } });
    if (customerRole) {
      await prisma.roleAssignment.create({
        data: { userId: user.id, roleId: customerRole.id },
      });
    }

    return user;
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.status !== 'active') {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.INVALID_CREDENTIALS);
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.INVALID_CREDENTIALS);
    }

    const permissions = await loadUserPermissions(String(user.id));
    const payload: JwtPayload = {
      userId: String(user.id),
      role: user.role,
      userType: user.userType,
      permissions,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken, lastLogin: new Date() },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        userType: user.userType,
        permissions,
      },
    };
  }

  async refresh(refreshToken: string) {
    let payload: JwtPayload;
    try {
      payload = verifyRefreshToken(refreshToken) as JwtPayload;
    } catch {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, 'Invalid refresh token');
    }

    const user = await prisma.user.findUnique({ where: { id: Number(payload.userId) } });
    if (!user || user.refreshToken !== refreshToken) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, 'Invalid refresh token');
    }

    const permissions = await loadUserPermissions(String(user.id));
    const newPayload: JwtPayload = {
      userId: String(user.id),
      role: user.role,
      userType: user.userType,
      permissions,
    };

    const newAccessToken = signAccessToken(newPayload);
    const newRefreshToken = signRefreshToken(newPayload);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: newRefreshToken },
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async logout(userId: string) {
    await prisma.user.update({
      where: { id: Number(userId) },
      data: { refreshToken: null },
    });
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({ where: { id: Number(userId) } });
    if (!user) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, 'User not found');
    }

    const isValid = await bcrypt.compare(oldPassword, user.password);
    if (!isValid) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: Number(userId) },
      data: { password: hashedPassword },
    });
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
      select: {
        id: true, name: true, email: true, phone: true, role: true, userType: true,
        avatar: true, emailVerified: true, phoneVerified: true,
        createdAt: true,
      },
    });
    if (!user) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, 'User not found');
    }
    return user;
  }

  async updateProfile(userId: string, data: { name?: string; phone?: string; avatar?: string }) {
    const user = await prisma.user.update({
      where: { id: Number(userId) },
      data,
      select: {
        id: true, name: true, email: true, phone: true, role: true, userType: true,
        avatar: true, emailVerified: true, phoneVerified: true,
        createdAt: true,
      },
    });
    return user;
  }
}

export const authService = new AuthService();
