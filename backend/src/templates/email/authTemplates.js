const { renderEmailLayout } = require('./layout');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function passwordResetTemplate({ name, resetUrl, logoSrc }) {
  const safeName = escapeHtml(name || 'Customer');
  const safeUrl = escapeHtml(resetUrl);
  const subject = 'Reset Your Password — ORGION';

  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#1C1C1C;">
      Namaste ${safeName},
    </p>
    <p style="margin:0 0 20px;font-size:15px;line-height:1.65;color:#555550;">
      We received a request to reset the password for your ORGION account. Click the button below to choose a new password and get back to your account.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FDFBF8;border:1px solid #E5DFD3;border-radius:10px;margin:0 0 18px;">
      <tr>
        <td style="padding:13px 18px;width:50%;vertical-align:top;">
          <p style="margin:0 0 3px;font-size:10px;letter-spacing:0.08em;text-transform:uppercase;color:#7A776F;font-weight:700;">Link Validity</p>
          <p style="margin:0;font-size:13.5px;font-weight:700;color:#213D23;">30 Minutes</p>
        </td>
        <td style="padding:13px 18px;width:50%;vertical-align:top;border-left:1px solid #E5DFD3;">
          <p style="margin:0 0 3px;font-size:10px;letter-spacing:0.08em;text-transform:uppercase;color:#7A776F;font-weight:700;">Usage Limit</p>
          <p style="margin:0;font-size:13.5px;font-weight:700;color:#213D23;">Single Use Only</p>
        </td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;border:1px solid #E5DFD3;border-left:3px solid #C9A66B;border-radius:10px;margin:0 0 18px;">
      <tr>
        <td style="padding:13px 16px;font-size:12.5px;line-height:1.6;color:#5D5D57;">
          <strong style="color:#213D23;">Didn&rsquo;t request this?</strong> You can safely ignore this email &mdash; your current password will remain unchanged and secure.
        </td>
      </tr>
    </table>
    <div style="margin-top:18px;padding:12px 15px;border-radius:10px;background-color:#F7F5F2;border:1px solid #ECE7DE;font-size:11.5px;line-height:1.6;color:#6B6B66;word-break:break-all;">
      Having trouble with the button? Copy and paste this link into your browser:<br />
      <a href="${safeUrl}" style="color:#2F5632;text-decoration:underline;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;">${safeUrl}</a>
    </div>
  `;

  const html = renderEmailLayout({
    preheader: 'Reset your ORGION account password (link expires in 30 minutes).',
    eyebrow: 'Account Security',
    heading: 'Reset Your Password',
    bodyHtml,
    ctaLabel: 'Reset My Password',
    ctaUrl: resetUrl,
    logoSrc,
  });

  const text = `Hello ${name || 'Customer'},\n\nWe received a request to reset your ORGION password.\nSet a new password using this link (expires in 30 minutes):\n${resetUrl}\n\nIf you didn't request this, you can safely ignore this email.\n`;

  return { subject, html, text };
}

module.exports = {
  passwordResetTemplate,
};
