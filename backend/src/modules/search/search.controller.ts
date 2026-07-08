import { Request, Response, NextFunction } from 'express';
import { searchService } from './search.service';
import { sendSuccess } from '../../common/utils/response';

export class SearchController {
  async search(req: Request, res: Response, next: NextFunction) {
    try {
      const query = req.query.q as string;
      if (!query) {
        res.status(400).json({ success: false, message: 'Search query is required' });
        return;
      }
      const result = await searchService.search(query, req.query as Record<string, unknown>);
      sendSuccess(res, result.products, 'Search results', 200, {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch (err) { next(err); }
  }

  async suggestions(req: Request, res: Response, next: NextFunction) {
    try {
      const query = req.query.q as string;
      if (!query) {
        res.status(400).json({ success: false, message: 'Search query is required' });
        return;
      }
      const result = await searchService.suggestions(query);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  }
}

export const searchController = new SearchController();
