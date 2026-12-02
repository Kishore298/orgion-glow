const path = require('path');
const { siteConfig, getPrimaryCustomerUrl } = require('../../config/site.config');

const BRAND_LOGO_CID = 'orgion-logo@orgion.in';
const BRAND_LOGO_PATH = path.resolve(__dirname, '../../assets/orgion-logo.png');

/**
 * Shared branded responsive email layout with ORGION logo header & footer,
 * cream botanical palette, Georgia serif headings, and email-client-safe tables.
 */
function renderEmailLayout({
  preheader = '',
  eyebrow = '',
  heading,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  logoSrc,
}) {
  const year = new Date().getFullYear();
  const baseUrl = getPrimaryCustomerUrl();
  const resolvedLogoSrc = logoSrc || `${baseUrl}/orgion-logo.png`;
  const shopUrl = `${baseUrl}/shop`;
  const ordersUrl = `${baseUrl}/account/orders`;
  const instagramUrl = siteConfig.socialLinks?.instagram || baseUrl;
  const whatsappDigits = String(siteConfig.whatsappNumber || '').replace(/[^\d]/g, '');
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : baseUrl;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <link rel="icon" type="image/png" href="${baseUrl}/orgion-favicon.png" />
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF8F5;color:#1C1C1C;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${preheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E8E2D8;border-radius:16px;overflow:hidden;box-shadow:0 8px 28px rgba(47,86,50,0.06);">
          <tr>
            <td style="height:4px;background-color:#2F5632;background-image:linear-gradient(90deg,#2F5632 0%,#3D6B40 65%,#C9A66B 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:26px 32px 22px;border-bottom:1px solid #ECE8E1;text-align:center;background-color:#FAF8F5;">
              <a href="${baseUrl}" target="_blank" style="text-decoration:none;display:inline-block;">
                <img src="${resolvedLogoSrc}" alt="ORGION — The Secret Glow" width="136" style="display:block;margin:0 auto;width:136px;max-width:100%;height:auto;border:0;" />
              </a>
              <p style="margin:10px 0 0;font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#8A795D;font-weight:600;">
                Handcrafted Herbal Skincare &amp; Lip Care
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 32px 30px;">
              ${
                eyebrow
                  ? `<div style="margin:0 0 12px;">
                      <span style="display:inline-block;background-color:#E3F0E6;color:#2F5632;border:1px solid #C6DEC9;border-radius:999px;padding:4px 12px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">${eyebrow}</span>
                    </div>`
                  : ''
              }
              <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;color:#2F5632;font-weight:600;">${heading}</h1>
              ${bodyHtml}
              ${
                ctaLabel && ctaUrl
                  ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:28px 0 6px;">
                      <tr>
                        <td align="center">
                          <a href="${ctaUrl}" target="_blank" style="display:inline-block;background-color:#3D6B40;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;letter-spacing:0.02em;padding:13px 30px;border-radius:10px;">${ctaLabel}</a>
                        </td>
                      </tr>
                    </table>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="padding:26px 32px 28px;background-color:#F7F5F2;border-top:1px solid #ECE8E1;text-align:center;">
              <a href="${baseUrl}" target="_blank" style="text-decoration:none;display:inline-block;margin-bottom:12px;">
                <img src="${resolvedLogoSrc}" alt="ORGION" width="96" style="display:block;margin:0 auto;width:96px;max-width:100%;height:auto;border:0;" />
              </a>
              <p style="margin:0 0 12px;font-size:12px;line-height:1.6;color:#6B6B66;">
                <a href="${shopUrl}" target="_blank" style="color:#2F5632;text-decoration:none;font-weight:600;">Shop</a>
                <span style="color:#C9A66B;margin:0 8px;">&bull;</span>
                <a href="${ordersUrl}" target="_blank" style="color:#2F5632;text-decoration:none;font-weight:600;">My Orders</a>
                <span style="color:#C9A66B;margin:0 8px;">&bull;</span>
                <a href="${instagramUrl}" target="_blank" style="color:#2F5632;text-decoration:none;font-weight:600;">Instagram</a>
              </p>
              <p style="margin:0;font-size:12px;line-height:1.6;color:#6B6B66;">
                Need help? Email <a href="mailto:${siteConfig.supportEmail}" style="color:#3D6B40;text-decoration:none;font-weight:500;">${siteConfig.supportEmail}</a>
                &middot; WhatsApp <a href="${whatsappUrl}" target="_blank" style="color:#3D6B40;text-decoration:none;font-weight:500;">${siteConfig.supportPhone}</a>
              </p>
              <p style="margin:8px 0 0;font-size:11px;line-height:1.5;color:#8B8B85;">
                &copy; ${year} ${siteConfig.storeName} &middot; ${siteConfig.businessAddress.line1}, ${siteConfig.businessAddress.line2}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

module.exports = {
  renderEmailLayout,
  BRAND_LOGO_CID,
  BRAND_LOGO_PATH,
};
