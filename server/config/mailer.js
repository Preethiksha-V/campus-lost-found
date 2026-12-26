const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

let transporter = null;

async function getTransporter() {
  if (transporter) return transporter;

  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT, 10) || 587,
      secure: parseInt(process.env.EMAIL_PORT, 10) === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
    console.log(`[Mailer] Configured SMTP via ${process.env.EMAIL_HOST}`);
  } else {
    // Development / Test transporter
    transporter = {
      sendMail: async (mailOptions) => {
        console.log('\n======================================================');
        console.log('[DEV EMAIL INTERCEPTED]');
        console.log(`To:      ${mailOptions.to}`);
        console.log(`Subject: ${mailOptions.subject}`);
        console.log('------------------------------------------------------');
        if (mailOptions.text) console.log(mailOptions.text);
        console.log('======================================================\n');
        return { messageId: `dev-msg-${Date.now()}` };
      }
    };
    console.log('[Mailer] Operating in Dev/Console mode (emails logged to terminal)');
  }

  return transporter;
}

module.exports = { getTransporter };
