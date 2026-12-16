import express from 'express';
import { getAuditLogs } from '../controllers/auditController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protectAdmin, getAuditLogs);

export default router;
