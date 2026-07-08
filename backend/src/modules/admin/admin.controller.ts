import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../lib/prisma';
import { sendSuccess } from '../../common/utils/response';
import { getPaginationParams, getPaginationMeta } from '../../common/utils/pagination';
import bcrypt from 'bcryptjs';

export class AdminController {
  async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const pagination = getPaginationParams(req.query as Record<string, unknown>);
      const [users, total] = await Promise.all([
        prisma.user.findMany({
          select: { id: true, name: true, email: true, phone: true, role: true, userType: true, status: true, emailVerified: true, createdAt: true },
          skip: (pagination.page - 1) * pagination.limit,
          take: pagination.limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.user.count(),
      ]);
      sendSuccess(res, users, 'Fetched successfully', 200, getPaginationMeta(total, pagination));
    } catch (err) { next(err); }
  }

  async getUserById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: Number(req.params.id) },
        select: { id: true, name: true, email: true, phone: true, role: true, userType: true, status: true, emailVerified: true, createdAt: true },
      });
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }
      sendSuccess(res, user);
    } catch (err) { next(err); }
  }

  async createUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, email, password, phone, role, userType } = req.body;
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        res.status(409).json({ success: false, message: 'Email already exists' });
        return;
      }
      const hashedPassword = await bcrypt.hash(password, 12);
      const user = await prisma.user.create({
        data: { name, email, password: hashedPassword, phone, role, userType: userType || role === 'admin' || role === 'super_admin' ? 'admin_user' : 'customer', emailVerified: true },
        select: { id: true, name: true, email: true, phone: true, role: true, status: true, createdAt: true },
      });
      sendSuccess(res, user, 'User created', 201);
    } catch (err) { next(err); }
  }

  async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.user.delete({ where: { id: Number(req.params.id) } });
      sendSuccess(res, null, 'User deleted');
    } catch (err) { next(err); }
  }
  async getCustomers(req: Request, res: Response, next: NextFunction) {
    try {
      const pagination = getPaginationParams(req.query as Record<string, unknown>);
      const where = { role: 'customer' as const };
      const [customers, total] = await Promise.all([
        prisma.user.findMany({
          where,
          select: { id: true, name: true, email: true, phone: true, status: true, createdAt: true },
          skip: (pagination.page - 1) * pagination.limit,
          take: pagination.limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.user.count({ where }),
      ]);
      sendSuccess(res, customers, 'Fetched successfully', 200, getPaginationMeta(total, pagination));
    } catch (err) { next(err); }
  }

  async getCustomerById(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await prisma.user.findFirst({
        where: { id: Number(req.params.id), role: 'customer' },
        select: {
          id: true, name: true, email: true, phone: true, role: true,
          status: true, emailVerified: true, createdAt: true,
          _count: { select: { orders: true, reviews: true } },
        },
      });
      if (!customer) {
        res.status(404).json({ success: false, message: 'Customer not found' });
        return;
      }
      sendSuccess(res, customer);
    } catch (err) { next(err); }
  }

  async updateCustomer(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await prisma.user.update({
        where: { id: Number(req.params.id) },
        data: req.body,
        select: { id: true, name: true, email: true, phone: true, status: true },
      });
      sendSuccess(res, customer, 'Updated successfully');
    } catch (err) { next(err); }
  }

  async toggleCustomerStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await prisma.user.findUnique({ where: { id: Number(req.params.id) } });
      if (!customer) {
        res.status(404).json({ success: false, message: 'Customer not found' });
        return;
      }
      const updated = await prisma.user.update({
        where: { id: Number(req.params.id) },
        data: { status: customer.status === 'active' ? 'inactive' : 'active' },
        select: { id: true, name: true, email: true, status: true },
      });
      sendSuccess(res, updated, 'Status updated');
    } catch (err) { next(err); }
  }

  async getCustomerOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const pagination = getPaginationParams(req.query as Record<string, unknown>);
      const [orders, total] = await Promise.all([
        prisma.order.findMany({
          where: { userId: Number(req.params.id) },
          include: { items: true },
          skip: (pagination.page - 1) * pagination.limit,
          take: pagination.limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.order.count({ where: { userId: Number(req.params.id) } }),
      ]);
      sendSuccess(res, orders, 'Fetched successfully', 200, getPaginationMeta(total, pagination));
    } catch (err) { next(err); }
  }

  async getCustomerAddresses(req: Request, res: Response, next: NextFunction) {
    try {
      const addresses = await prisma.address.findMany({
        where: { userId: Number(req.params.id) },
        orderBy: { createdAt: 'desc' },
      });
      sendSuccess(res, addresses);
    } catch (err) { next(err); }
  }
}

export const adminController = new AdminController();
