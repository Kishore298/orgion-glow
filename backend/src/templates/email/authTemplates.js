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
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:#555550;">
      We received a request to reset the password for your ORGION account. Click the button below to choose a new password and regain access to your rituals.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;border:1px solid #E8E2D8;border-left:3px solid #C9A66B;border-radius:10px;margin:0 0 18px;">
      <tr>
        <td style="padding:14px 18px;font-size:13px;line-height:1.6;color:#555550;">
          <strong style="color:#2F5632;">Security note:</strong> This reset link is valid for <strong>30 minutes</strong> and can be used only once. If you didn&rsquo;t request this change, your account remains safe and you can ignore this email.
        </td>
      </tr>
    </table>
    <div style="margin-top:20px;padding:12px 14px;border-radius:10px;background-color:#F7F5F2;border:1px solid #ECE8E1;font-size:12px;line-height:1.55;color:#6B6B66;word-break:break-all;">
      Having trouble with the button? Copy and paste this URL into your browser:<br />
      <a href="${safeUrl}" style="color:#3D6B40;text-decoration:underline;">${safeUrl}</a>
    </div>
  `;

  const html = renderEmailLayout({
    preheader: 'Reset your ORGION account password (link expires in 30 minutes).',
    eyebrow: 'Account Security',
    heading: 'Reset Your Password',
    bodyHtml,
    ctaLabel: 'Set New Password',
    ctaUrl: resetUrl,
    logoSrc,
  });

  const text = `Hello ${name || 'Customer'},\n\nWe received a request to reset your ORGION password.\nSet a new password using this link (expires in 30 minutes):\n${resetUrl}\n\nIf you didn't request this, you can safely ignore this email.\n`;

  return { subject, html, text };
}

module.exports = {
  passwordResetTemplate,
};
