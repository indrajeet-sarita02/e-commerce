export class UploadService {
  processUploadedFiles(files: Express.Multer.File[]): { url: string }[] {
    return files.map((file) => ({
      url: file.path.replace(/^public[\\/]/, ''),
    }));
  }
}

export const uploadService = new UploadService();
