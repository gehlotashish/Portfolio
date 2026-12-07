import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  submitContactMessage,
  getMessages,
  markMessageRead,
  deleteMessage,
} from '../controllers/contactController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many messages sent from this IP. Please wait a few minutes before trying again.',
  },
});

router.post('/', contactLimiter, submitContactMessage);
router.get('/', protectAdmin, getMessages);
router.patch('/:id/read', protectAdmin, markMessageRead);
router.delete('/:id', protectAdmin, deleteMessage);

export default router;
