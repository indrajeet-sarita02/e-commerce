import { Router } from 'express';
import { uploadController } from './upload.controller';
import { upload } from '../../common/middleware/upload';

const router = Router();

router.post('/', upload.array('images', 10), uploadController.uploadImages.bind(uploadController));

export default router;
