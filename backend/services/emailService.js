const nodemailer = require('nodemailer');

// Setup Real Gmail SMTP
let transporter;

async function initTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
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
    
    const info = await t.sendMail({
      from: '"Jeevix ERMS" <jeevixtechnologies@gmail.com>',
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
