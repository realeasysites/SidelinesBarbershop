// Optional email alert for new messages. Only runs when SMTP vars + NOTIFY_EMAIL are set.
let transporter = null;

function getTransport() {
  if (transporter) return transporter;
  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const nodemailer = require('nodemailer');
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_PORT || 465) === '465',
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

async function notifyNewMessage(msg) {
  const to = process.env.NOTIFY_EMAIL;
  const t = getTransport();
  if (!to || !t) return;
  const lines = [
    `Topic: ${msg.topic}`,
    `Name: ${msg.name}`,
    msg.phone ? `Phone: ${msg.phone}` : null,
    msg.email ? `Email: ${msg.email}` : null,
    '',
    msg.message,
    '',
    'See all messages: /admin',
  ].filter((l) => l !== null);
  try {
    await t.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      replyTo: msg.email || undefined,
      subject: `New website message — ${msg.topic} (${msg.name})`,
      text: lines.join('\n'),
    });
  } catch (err) {
    console.error('Email alert failed:', err.message);
  }
}

module.exports = { notifyNewMessage };
