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
  secondaryLabel,
  secondaryUrl,
  logoSrc,
}) {
  const year = new Date().getFullYear();
  const baseUrl = getPrimaryCustomerUrl();
  const resolvedLogoSrc = logoSrc || `${baseUrl}/orgion-logo.png`;
  const shopUrl = `${baseUrl}/shop`;
  const ordersUrl = `${baseUrl}/account/orders`;
  const contactUrl = `${baseUrl}/contact`;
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
  <style>
    @media only screen and (min-width: 601px) {
      .email-outer { padding: 32px 16px !important; }
      .email-header { padding: 28px 34px 24px !important; }
      .email-body { padding: 32px 34px 30px !important; }
      .email-footer { padding: 28px 34px 30px !important; }
    }
    @media only screen and (max-width: 600px) {
      .email-outer { padding: 8px 4px !important; }
      .email-card { border-radius: 10px !important; }
      .email-header { padding: 20px 14px 18px !important; }
      .email-body { padding: 22px 14px 22px !important; }
      .email-footer { padding: 22px 14px 24px !important; }
      .meta-cell { padding: 10px 8px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#F5F1EA;color:#1C1C1C;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${preheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-outer" style="background-color:#F5F1EA;padding:12px 6px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" class="email-card" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E5DFD3;border-radius:12px;overflow:hidden;box-shadow:0 8px 24px rgba(33,61,35,0.05);">
          <tr>
            <td class="email-header" style="padding:22px 16px 18px;border-bottom:1px solid #ECE7DE;text-align:center;background-color:#FDFBF8;">
              <a href="${baseUrl}" target="_blank" style="text-decoration:none;display:inline-block;">
                <img src="${resolvedLogoSrc}" alt="ORGION — The Secret Glow" width="128" style="display:block;margin:0 auto;width:128px;max-width:100%;height:auto;border:0;" />
              </a>
              <table role="presentation" align="center" cellspacing="0" cellpadding="0" style="margin:10px auto 0;">
                <tr>
                  <td style="width:24px;border-top:1px solid #C9A66B;font-size:0;line-height:0;">&nbsp;</td>
                  <td style="padding:0 8px;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#8A795D;font-weight:700;white-space:nowrap;">
                    Herbal Skincare &amp; Lip Care
                  </td>
                  <td style="width:24px;border-top:1px solid #C9A66B;font-size:0;line-height:0;">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="email-body" style="padding:24px 16px 24px;">
              ${
                eyebrow
                  ? `<div style="margin:0 0 10px;">
                      <span style="display:inline-block;background-color:#E3F0E6;color:#213D23;border:1px solid #C6DEC9;border-radius:999px;padding:4px 12px;font-size:10.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;">${eyebrow}</span>
                    </div>`
                  : ''
              }
              <h1 style="margin:0 0 14px;font-family:Georgia,'Times New Roman',serif;font-size:23px;line-height:1.28;color:#213D23;font-weight:600;letter-spacing:-0.01em;">${heading}</h1>
              ${bodyHtml}
              ${
                ctaLabel && ctaUrl
                  ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0 4px;">
                      <tr>
                        <td align="center">
                          <a href="${ctaUrl}" target="_blank" style="display:inline-block;background-color:#2F5632;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;letter-spacing:0.03em;padding:13px 32px;border-radius:8px;">${ctaLabel}</a>
                        </td>
                      </tr>
                      ${
                        secondaryLabel && secondaryUrl
                          ? `<tr>
                              <td align="center" style="padding-top:12px;">
                                <a href="${secondaryUrl}" target="_blank" style="font-size:12.5px;font-weight:600;color:#3D6B40;text-decoration:underline;">${secondaryLabel}</a>
                              </td>
                            </tr>`
                          : ''
                      }
                    </table>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td class="email-footer" style="padding:24px 16px 26px;background-color:#F5F1EA;border-top:1px solid #E5DFD3;text-align:center;">
              <a href="${baseUrl}" target="_blank" style="text-decoration:none;display:inline-block;margin-bottom:10px;">
                <img src="${resolvedLogoSrc}" alt="ORGION" width="88" style="display:block;margin:0 auto;width:88px;max-width:100%;height:auto;border:0;" />
              </a>
              <p style="margin:0 0 12px;font-size:11.5px;line-height:1.5;color:#7A776F;">
                Small-batch botanical formulations handcrafted in Nagercoil, India
              </p>
              <p style="margin:0 0 14px;font-size:12px;line-height:1.6;color:#6B6B66;">
                <a href="${shopUrl}" target="_blank" style="color:#213D23;text-decoration:none;font-weight:600;">Shop Collection</a>
                <span style="color:#C9A66B;margin:0 7px;">&bull;</span>
                <a href="${ordersUrl}" target="_blank" style="color:#213D23;text-decoration:none;font-weight:600;">My Orders</a>
                <span style="color:#C9A66B;margin:0 7px;">&bull;</span>
                <a href="${contactUrl}" target="_blank" style="color:#213D23;text-decoration:none;font-weight:600;">Contact</a>
                <span style="color:#C9A66B;margin:0 7px;">&bull;</span>
                <a href="${instagramUrl}" target="_blank" style="color:#213D23;text-decoration:none;font-weight:600;">Instagram</a>
              </p>
              <table role="presentation" align="center" cellspacing="0" cellpadding="0" style="margin:0 auto 12px;background-color:#FFFFFF;border:1px solid #E5DFD3;border-radius:8px;">
                <tr>
                  <td style="padding:8px 14px;font-size:11.5px;color:#5D5D57;line-height:1.5;">
                    Need assistance? Email <a href="mailto:${siteConfig.supportEmail}" style="color:#2F5632;text-decoration:none;font-weight:600;">${siteConfig.supportEmail}</a>
                    &nbsp;|&nbsp; WhatsApp <a href="${whatsappUrl}" target="_blank" style="color:#2F5632;text-decoration:none;font-weight:600;">${siteConfig.supportPhone}</a>
                  </td>
                </tr>
              </table>
              <p style="margin:0;font-size:11px;line-height:1.5;color:#8B8880;">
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
