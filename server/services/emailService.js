const { getTransporter } = require('../config/mailer');

const DEFAULT_FROM = '"Campus Lost & Found" <no-reply@example.com>';

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * Send 6-digit OTP email for registration or password reset
 */
async function sendOtpEmail(email, otp, purpose = 'REGISTRATION') {
  const transporter = await getTransporter();

  const isRegistration = purpose === 'REGISTRATION';
  const subject = isRegistration 
    ? 'VIT Lost & Found Portal - Verify Your Institutional Email' 
    : 'VIT Lost & Found Portal - Password Reset OTP';

  const titleText = isRegistration 
    ? 'Institutional Email Verification' 
    : 'Password Reset Request';

  const bodyDesc = isRegistration
    ? 'Please use the 6-digit one-time verification code below to verify your VIT campus identity and complete your account registration.'
    : 'A password reset was requested for your VIT Lost & Found account. Use the code below to reset your password.';

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>${subject}</title>
    <style>
      body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f1f5f9; margin: 0; padding: 20px; color: #0f172a; }
      .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; }
      .header { background: #0a2540; padding: 24px; text-align: center; color: #ffffff; }
      .header h1 { margin: 0; font-size: 20px; letter-spacing: 0.5px; }
      .header p { margin: 6px 0 0 0; font-size: 13px; color: #94a3b8; }
      .content { padding: 32px 28px; }
      .otp-box { background: #f8fafc; border: 2px dashed #0a2540; border-radius: 8px; padding: 18px; text-align: center; margin: 24px 0; }
      .otp-code { font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #0a2540; font-family: monospace; }
      .notice { font-size: 12px; color: #64748b; margin-top: 16px; line-height: 1.5; }
      .footer { background: #f8fafc; padding: 16px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>Campus Lost &amp; Found</h1>
        <p>Student project</p>
      </div>
      <div class="content">
        <h2 style="font-size: 18px; color: #0f172a; margin-top: 0;">${titleText}</h2>
        <p style="font-size: 14px; color: #334155; line-height: 1.6;">${bodyDesc}</p>
        
        <div class="otp-box">
          <div class="otp-code">${otp}</div>
        </div>

        <p class="notice">
          &#9888; <strong>Security Notice:</strong> This code is confidential and will expire in <strong>10 minutes</strong>. Never share it with anyone.
        </p>
      </div>
      <div class="footer">
        Automated message from a student project. Not an official VIT service.
      </div>
    </div>
  </body>
  </html>
  `;

  const text = `VIT Campus Lost & Found Portal\n\n${titleText}\n\nYour 6-digit verification code: ${otp}\n\nThis code expires in 10 minutes. Do not share it with anyone.`;

  return await transporter.sendMail({
    from: process.env.EMAIL_FROM || DEFAULT_FROM,
    to: email,
    subject,
    text,
    html
  });
}

/**
 * Send notification when a contact claim is approved
 */
async function sendClaimApprovalEmail(requesterEmail, itemName, reporterEmail, notes) {
  const transporter = await getTransporter();
  const subject = `Claim Approved: "${itemName}" - VIT Lost & Found`;

  const html = `
  <div style="font-family: sans-serif; padding: 20px; color: #1e293b;">
    <h2 style="color: #059669;">&#10004; Contact Claim Approved!</h2>
    <p>Your ownership verification proof for <strong>"${escapeHtml(itemName)}"</strong> has been accepted by the reporter.</p>
    <div style="background: #f1f5f9; padding: 16px; border-radius: 8px; margin: 16px 0;">
      <p style="margin: 0 0 8px 0;"><strong>Verified Institutional Contact:</strong></p>
      <p style="margin: 0; font-size: 16px; color: #0a2540; font-weight: bold;">${escapeHtml(reporterEmail)}</p>
      ${notes ? `<p style="margin: 12px 0 0 0; font-size: 13px; color: #475569;"><strong>Reporter Note:</strong> ${escapeHtml(notes)}</p>` : ''}
    </div>
    <p style="font-size: 13px; color: #64748b;">
      Please reach out using your VIT email to coordinate safe item handover on campus.
    </p>
  </div>
  `;

  return await transporter.sendMail({
    from: process.env.EMAIL_FROM || DEFAULT_FROM,
    to: requesterEmail,
    subject,
    html
  });
}

module.exports = { sendOtpEmail, sendClaimApprovalEmail };
