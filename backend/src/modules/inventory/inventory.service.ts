import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/app-error';
import { HTTP_STATUS } from '../../common/constants';

export class InventoryService {
  async getAll() {
    return prisma.inventory.findMany({
      include: {
        product: { select: { id: true, name: true, slug: true, sku: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getByProduct(productId: string) {
    const inventory = await prisma.inventory.findUnique({
      where: { productId: Number(productId) },
      include: {
        product: { select: { id: true, name: true, slug: true, sku: true } },
      },
    });
    if (!inventory) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Inventory not found');
    return inventory;
  }

  async adjustStock(productId: string, stock: number, lowStockThreshold?: number) {
    const inventory = await prisma.inventory.findUnique({ where: { productId: Number(productId) } });
    if (!inventory) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Inventory not found');

    return prisma.inventory.update({
      where: { productId: Number(productId) },
      data: {
        stock,
        ...(lowStockThreshold !== undefined ? { lowStockThreshold } : {}),
      },
    });
  }

  async getLowStock() {
    return prisma.inventory.findMany({
      where: {
        stock: { lte: prisma.inventory.fields.lowStockThreshold },
      },
      include: {
        product: { select: { id: true, name: true, slug: true, sku: true } },
      },
    });
  }

  async getHistory(productId: string) {
    return prisma.inventoryHistory.findMany({
      where: { productId: Number(productId) },
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { id: true, name: true } },
      },
    });
  }
}

export const inventoryService = new InventoryService();
