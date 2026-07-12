import nodemailer from 'nodemailer';
import config from '../config/index.js';

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  if (!config.email.user || !config.email.pass) {
    return null;
  }

  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: config.email.user,
      pass: config.email.pass,
    },
  });

  return transporter;
};

export const sendMail = async ({ to, subject, html, text }) => {
  const tx = getTransporter();
  if (!tx) {
    console.warn('[email] Skipped (EMAIL_USER / EMAIL_PASS not configured):', subject);
    return { skipped: true };
  }

  const info = await tx.sendMail({
    from: config.email.from,
    to,
    subject,
    text,
    html,
  });

  return { skipped: false, messageId: info.messageId };
};

export const sendLicenseExpiryReminder = async ({ to, driverName, licenseNumber, expiryDate, daysLeft }) => {
  const subject = `TransitOps: License expiry reminder for ${driverName}`;
  const text = `Hello,\n\nDriver ${driverName} (license ${licenseNumber}) expires in ${daysLeft} day(s) on ${expiryDate}.\nPlease renew before dispatch.\n\n— TransitOps`;
  const html = `
    <div style="font-family:Arial,sans-serif;color:#1a2b3c">
      <h2 style="color:#0B3A5C">License Expiry Reminder</h2>
      <p>Driver <strong>${driverName}</strong> (license <strong>${licenseNumber}</strong>) expires in <strong>${daysLeft}</strong> day(s) on <strong>${expiryDate}</strong>.</p>
      <p>Expired licenses cannot be used for trip dispatch.</p>
      <p style="color:#5a6b7c">— TransitOps</p>
    </div>
  `;

  return sendMail({ to, subject, text, html });
};
