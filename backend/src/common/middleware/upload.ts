import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { nanoid } from 'nanoid';
import { env } from '../../config/env';
import { AppError } from '../errors/app-error';
import { HTTP_STATUS } from '../constants';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const year = new Date().getFullYear().toString();
    const dir = path.join(env.uploadDir, year);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${nanoid()}${ext}`);
  },
});

const fileFilter = (_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError(HTTP_STATUS.BAD_REQUEST, 'Only JPEG, PNG, WebP, and AVIF images are allowed'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.maxFileSize,
  },
});
