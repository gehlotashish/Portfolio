import express from 'express';
import { getPublicConfig, updateConfig, downloadCv } from '../controllers/configController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { uploadCvPdf } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getPublicConfig);
router.get('/cv', downloadCv);
router.put('/', protectAdmin, uploadCvPdf.single('cv'), updateConfig);

export default router;
