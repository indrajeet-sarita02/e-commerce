import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { productService } from './product.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response';
import { getPaginationParams, getPaginationMeta } from '../../common/utils/pagination';
import { MESSAGES } from '../../common/constants';

export class ProductController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const pagination = getPaginationParams(req.query as Record<string, unknown>);
      const { products, total } = await productService.getAll(pagination, req.query as Record<string, unknown>);
      sendSuccess(res, products, MESSAGES.FETCHED, 200, getPaginationMeta(total, pagination));
    } catch (err) { next(err); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await productService.getById(req.params.id);
      sendSuccess(res, product);
    } catch (err) { next(err); }
  }

  async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await productService.getBySlug(req.params.slug);
      sendSuccess(res, product);
    } catch (err) { next(err); }
  }

  async getRelated(req: Request, res: Response, next: NextFunction) {
    try {
      const products = await productService.getRelated(req.params.slug);
      sendSuccess(res, products);
    } catch (err) { next(err); }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const product = await productService.create(req.body, req.user!.userId);
      sendCreated(res, product);
    } catch (err) { next(err); }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const product = await productService.update(req.params.id, req.body);
      sendSuccess(res, product, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await productService.delete(req.params.id);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async toggleStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const product = await productService.toggleStatus(req.params.id);
      sendSuccess(res, product, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }

  async duplicate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const product = await productService.duplicate(req.params.id, req.user!.userId);
      sendCreated(res, product);
    } catch (err) { next(err); }
  }

  async addImage(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ success: false, message: 'No file uploaded' });
        return;
      }
      const relativePath = file.path.replace(/^public[\\/]/, '');
      const image = await productService.addImage(
        req.params.id,
        relativePath,
        req.body.altText,
        req.body.isPrimary === 'true'
      );
      sendCreated(res, image);
    } catch (err) { next(err); }
  }

  async deleteImage(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await productService.deleteImage(req.params.imageId);
      sendNoContent(res);
    } catch (err) { next(err); }
  }

  async reorderImages(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await productService.reorderImages(req.params.id, req.body.imageIds);
      sendSuccess(res, null, MESSAGES.UPDATED);
    } catch (err) { next(err); }
  }
}

export const productController = new ProductController();
