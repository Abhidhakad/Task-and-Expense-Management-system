const nodemailer = require('nodemailer');
const logger = require('../config/logger');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT, 10) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    logger.warn('SMTP not configured, skipping email');
    return { messageId: 'skipped' };
  }

  try {
    const info = await transporter.sendMail({
      from: `"Task & Expense Manager" <${process.env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    });
    logger.info('Email sent', { messageId: info.messageId, to });
    return info;
  } catch (error) {
    logger.error('Email send failed', { error: error.message, to });
    throw error;
  }
};

const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${process.env.CORS_ORIGIN || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
  return sendEmail({
    to: email,
    subject: 'Password Reset Request',
    html: `
      <h2>Password Reset</h2>
      <p>You requested a password reset. Click the link below to reset your password:</p>
      <a href="${resetUrl}" style="padding:10px 20px;background:#4F46E5;color:white;text-decoration:none;border-radius:5px;">Reset Password</a>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `,
  });
};

const sendNotificationEmail = async (email, subject, message) => {
  return sendEmail({
    to: email,
    subject,
    html: `<div style="font-family:Arial;padding:20px;"><h3>${subject}</h3><p>${message}</p></div>`,
  });
};

module.exports = { sendEmail, sendPasswordResetEmail, sendNotificationEmail };
