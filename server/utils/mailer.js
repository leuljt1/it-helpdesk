const nodemailer = require('nodemailer');

let transporter;

async function getTransporter() {
  if (transporter) return transporter;
  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  } else {
    const acc = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: { user: acc.user, pass: acc.pass },
    });
  }
  return transporter;
}

async function sendWithBrevo(to, subject, text) {
  const recipients = (Array.isArray(to) ? to : [to]).map((email) => ({ email }));
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: 'IT Helpdesk', email: process.env.MAIL_FROM_EMAIL },
      to: recipients,
      subject,
      textContent: text,
    }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

async function sendMail(to, subject, text) {
  try {
    const t = await getTransporter();
    const info = await t.sendMail({
      from: process.env.MAIL_FROM || '"IT Helpdesk" <helpdesk@example.com>',
      to,
      subject,
      text,
    });
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.log('Email preview:', preview);
  } catch (err) {
    console.error('Email failed:', err.message);
  }
}

module.exports = sendMail;