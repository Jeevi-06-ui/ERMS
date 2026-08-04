const nodemailer = require('nodemailer');

// Setup Real Gmail SMTP
let transporter;

async function initTransporter() {
  if (!transporter) {
    const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
    const smtpPort = parseInt(process.env.SMTP_PORT || '587');
    const isSecure = smtpPort === 465;

    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: isSecure,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false
      },
      family: 4, // Force IPv4
      connectionTimeout: 10000 // 10 seconds connection timeout
    });
    console.log(`[Email Service] Connected to real Gmail SMTP via ${process.env.EMAIL_USER}`);
  }
  return transporter;
}

/**
 * Send an email
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - HTML body content
 */
async function sendEmail(to, subject, html) {
  try {
    const t = await initTransporter();
    
    const fromEmail = process.env.EMAIL_FROM || 'jeevixtechnologies@gmail.com';
    const info = await t.sendMail({
      from: `"Jeevix ERMS" <${fromEmail}>`,
      to: to,
      subject: subject,
      html: html,
    });

    console.log(`[Email Sent] Successfully sent real email to: ${to} | Subject: ${subject}`);
    return info;
  } catch (err) {
    console.error('[Email Service Error]', err);
    throw err;
  }
}

module.exports = {
  sendEmail
};
