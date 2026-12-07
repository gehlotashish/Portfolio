import nodemailer from 'nodemailer';

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const sendContactNotification = async ({ fullName, email, subject, message }, recipientEmail) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  const targetEmail = recipientEmail || process.env.CONTACT_EMAIL || SMTP_USER;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !targetEmail) {
    return { sent: false, reason: 'SMTP or recipient email not configured' };
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const safeName = escapeHtml(fullName);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br/>');

  await transporter.sendMail({
    from: SMTP_FROM || `"Portfolio Contact" <${SMTP_USER}>`,
    to: targetEmail,
    replyTo: email,
    subject: `[Portfolio Inquiry] ${subject}`,
    text: `New message from ${fullName} (${email})\n\nSubject: ${subject}\n\n${message}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #0B1026, #5B3FF6); color: #ffffff; padding: 20px 24px;">
          <h2 style="margin: 0; font-size: 18px;">New Portfolio Contact Message</h2>
        </div>
        <div style="padding: 24px; color: #1f2937; line-height: 1.6;">
          <p><strong>Name:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Subject:</strong> ${safeSubject}</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
          <p style="margin-bottom: 6px;"><strong>Message:</strong></p>
          <div style="background: #f9fafb; padding: 14px; border-radius: 8px;">${safeMessage}</div>
        </div>
      </div>
    `,
  });

  return { sent: true };
};
