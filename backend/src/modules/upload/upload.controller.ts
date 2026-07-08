import { Request, Response, NextFunction } from 'express';
import { uploadService } from './upload.service';
import { sendCreated } from '../../common/utils/response';

export class UploadController {
  async uploadImages(req: Request, res: Response, next: NextFunction) {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        res.status(400).json({ success: false, message: 'No files uploaded' });
        return;
      }
      const result = uploadService.processUploadedFiles(files);
      sendCreated(res, result);
    } catch (err) { next(err); }
  }
}

export const uploadController = new UploadController();
