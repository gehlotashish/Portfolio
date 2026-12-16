import ContactMessage from '../models/ContactMessage.js';
import SiteConfig from '../models/SiteConfig.js';
import { sendContactNotification } from '../services/emailService.js';
import { logAuditEvent } from '../utils/auditLogger.js';

export const submitContactMessage = async (req, res, next) => {
  try {
    const { fullName, email, subject, message, website } = req.body;

    // Basic honeypot spam protection: real users never fill the hidden "website" field
    if (website && String(website).trim().length > 0) {
      return res.status(400).json({ success: false, message: 'Spam submission rejected' });
    }

    const cleanName = String(fullName || '').trim();
    const cleanEmail = String(email || '').trim();
    const cleanSubject = String(subject || '').trim();
    const cleanMessage = String(message || '').trim();

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      return res.status(400).json({
        success: false,
        message: 'All fields (Full Name, Email, Subject, Message) are required',
      });
    }

    if (cleanMessage.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Message must be at least 10 characters long',
      });
    }

    const config = await SiteConfig.findOne({ key: 'primary' });
    let emailResult = { sent: false };

    try {
      emailResult = await sendContactNotification(
        {
          fullName: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
        },
        config?.email
      );
    } catch (mailErr) {
      console.warn('Nodemailer delivery skipped/failed:', mailErr.message);
    }

    const saved = await ContactMessage.create({
      fullName: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
      emailSent: Boolean(emailResult?.sent),
      ipAddress: req.ip || '',
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Your message has been received.',
      data: {
        id: saved._id,
        emailSent: saved.emailSent,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
};

export const markMessageRead = async (req, res, next) => {
  try {
    const { isRead } = req.body;
    const message = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { isRead: typeof isRead === 'boolean' ? isRead : true },
      { new: true }
    );
    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }
    await logAuditEvent(req, {
      action: 'update',
      entity: 'ContactMessage',
      entityId: message._id,
      summary: `Marked message "${message.subject}" as ${message.isRead ? 'read' : 'unread'}`,
    });
    res.json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }
    await logAuditEvent(req, {
      action: 'delete',
      entity: 'ContactMessage',
      entityId: message._id,
      summary: `Deleted contact message from ${message.fullName}`,
    });
    res.json({ success: true, message: 'Message deleted' });
  } catch (error) {
    next(error);
  }
};
