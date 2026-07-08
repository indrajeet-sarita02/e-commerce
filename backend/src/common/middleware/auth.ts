import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../../lib/prisma';
import { env } from '../../config/env';
import { AppError } from '../errors/app-error';
import { HTTP_STATUS, MESSAGES } from '../constants';
import { AuthenticatedRequest, JwtPayload } from '../types';

export async function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next(new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.UNAUTHORIZED));
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret) as JwtPayload;
    req.user = decoded;
    next();
  } catch {
    return next(new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.UNAUTHORIZED));
  }
}

export async function loadUserPermissions(req: AuthenticatedRequest, _res: Response, next: NextFunction): Promise<void> {
  if (!req.user) {
    return next();
  }

  try {
    const userRoles = await prisma.roleAssignment.findMany({
      where: { userId: Number(req.user.userId) },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    const permissionSlugs = new Set<string>();
    for (const ur of userRoles) {
      const roleWithPerms = ur as typeof ur & { role: { permissions: { permission: { slug: string } }[] } };
      for (const rp of roleWithPerms.role.permissions) {
        permissionSlugs.add(rp.permission.slug);
      }
    }

    req.user.permissions = Array.from(permissionSlugs);
    next();
  } catch {
    req.user.permissions = [];
    next();
  }
}

export function authorize(...roles: string[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.UNAUTHORIZED));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError(HTTP_STATUS.FORBIDDEN, MESSAGES.FORBIDDEN));
    }
    next();
  };
}

export function authorizeByUserType(...userTypes: string[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.UNAUTHORIZED));
    }
    if (!userTypes.includes(req.user.userType)) {
      return next(new AppError(HTTP_STATUS.FORBIDDEN, MESSAGES.FORBIDDEN));
    }
    next();
  };
}

export function requirePermission(...permissions: string[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.UNAUTHORIZED));
    }

    const userPerms = req.user.permissions || [];
    const hasAll = permissions.every((p) => userPerms.includes(p));

    if (!hasAll) {
      return next(new AppError(HTTP_STATUS.FORBIDDEN, MESSAGES.PERMISSION_DENIED));
    }
    next();
  };
}
