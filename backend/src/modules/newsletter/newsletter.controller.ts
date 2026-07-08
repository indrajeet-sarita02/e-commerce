import { Request, Response, NextFunction } from 'express';
import { newsletterService } from './newsletter.service';
import { sendSuccess } from '../../common/utils/response';

export class NewsletterController {
  async subscribe(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      if (!email) {
        res.status(400).json({ success: false, message: 'Email is required' });
        return;
      }
      await newsletterService.subscribe(email);
      sendSuccess(res, null, 'Subscribed successfully');
    } catch (err) {
      next(err);
    }
  }
}

export const newsletterController = new NewsletterController();
