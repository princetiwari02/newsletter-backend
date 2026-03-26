const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: parseInt(process.env.SMTP_PORT, 10) || 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Send a single email
 */
const sendMail = async ({ to, subject, html, text }) => {
  return transporter.sendMail({
    from: `"${process.env.FROM_NAME || 'Newsletter'}" <${process.env.FROM_EMAIL || 'no-reply@example.com'}>`,
    to,
    subject,
    html,
    text: text || '',
  });
};

/**
 * Send confirmation email to new subscriber
 */
const sendConfirmationEmail = async (subscriber) => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  const confirmUrl = `${baseUrl}/api/newsletter/confirm/${subscriber.confirmToken}`;
  return sendMail({
    to: subscriber.email,
    subject: 'Please confirm your subscription',
    html: `
      <h2>Hello ${subscriber.name || 'there'}! 👋</h2>
      <p>Thanks for subscribing. Please confirm your email address:</p>
      <a href="${confirmUrl}" style="background:#4F46E5;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;">
        Confirm Subscription
      </a>
      <p style="color:#888;font-size:12px;margin-top:20px;">
        Or paste this link: ${confirmUrl}
      </p>
    `,
  });
};

/**
 * Send unsubscribe confirmation
 */
const sendUnsubscribeEmail = async (email) => {
  return sendMail({
    to: email,
    subject: "You've been unsubscribed",
    html: `<p>You have been successfully unsubscribed. You won't receive any more emails from us.</p>`,
  });
};

module.exports = { sendMail, sendConfirmationEmail, sendUnsubscribeEmail };
