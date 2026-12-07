import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');

export const removeLocalUploadIfManaged = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== 'string' || !fileUrl.startsWith('/uploads/')) {
    return;
  }
  const safeFilename = path.basename(fileUrl);
  const fullPath = path.join(uploadsDir, safeFilename);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, (err) => {
      if (err) {
        console.warn(`Could not remove stale upload ${safeFilename}:`, err.message);
      }
    });
  }
};
