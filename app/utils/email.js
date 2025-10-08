const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendEmail({ to, subject, html }) {
  if (!process.env.SMTP_HOST) {
    /* eslint-disable no-console */
    console.warn('SMTP not configured. Skipping email send.');
    return { skipped: true };
  }
  return transporter.sendMail({
    from: process.env.SMTP_FROM || 'duttatanushree2302@gmail.com',
    to,
    subject,
    html,
  });
}

module.exports = { sendEmail };


