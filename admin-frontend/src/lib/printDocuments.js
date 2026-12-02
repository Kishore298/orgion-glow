import { formatDate, formatINR } from './format';

const STORE_FROM_ADDRESS = {
  company: 'ORGION',
  tagline: 'The Secret Glow',
  line1: 'Nagercoil',
  line2: 'Tamil Nadu, India',
  phone: '+91 93609 10640',
  email: 'orgion.we@gmail.com',
  website: 'orgion.in',
};

function getBrandLogoUrl() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/orgion-logo.png`;
  }
  return '/orgion-logo.png';
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerDirectHtmlPrint(htmlContent, title) {
  if (typeof document === 'undefined') return;
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.title = title;

  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(htmlContent);
  doc.close();

  let printed = false;
  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  const runPrint = () => {
    if (printed) return;
    printed = true;
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } finally {
      cleanup();
    }
  };

  const images = Array.from(doc.images || []);
  if (!images.length) {
    setTimeout(runPrint, 150);
    return;
  }

  let pending = images.filter((img) => !img.complete).length;
  if (pending === 0) {
    setTimeout(runPrint, 120);
    return;
  }

  const fallbackTimer = setTimeout(runPrint, 700);
  const onDone = () => {
    pending -= 1;
    if (pending <= 0) {
      clearTimeout(fallbackTimer);
      setTimeout(runPrint, 80);
    }
  };
  images.forEach((img) => {
    if (!img.complete) {
      img.addEventListener('load', onDone, { once: true });
      img.addEventListener('error', onDone, { once: true });
    }
  });
}

const SHARED_3X6_STYLES = `
  @page {
    size: 3in 6in;
    margin: 0;
  }
  * {
    box-sizing: border-box;
  }
  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #161614;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .sheet {
    width: 3in;
    height: 6in;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .sheet:last-child {
    page-break-after: auto;
    break-after: auto;
  }
`;

export function printOrderLabels(orders = []) {
  if (!orders.length) return;
  const logoUrl = escapeHtml(getBrandLogoUrl());

  const sheets = orders
    .map((order) => {
      const addr = order.addressSnapshot || {};
      const streetLine = [addr.line1, addr.line2, addr.landmark ? `Near ${addr.landmark}` : '']
        .filter(Boolean)
        .join(', ');
      const payMethod = String(order.payment?.method || 'PREPAID').toUpperCase();
      const totalItems = (order.items || []).reduce((sum, it) => sum + Number(it.qty || 1), 0);
      const trackingId = order.tracking?.trackingId;

      return `
        <section class="sheet label-sheet">
          <div class="label-frame">
            <header class="lbl-header">
              <img src="${logoUrl}" alt="ORGION" class="lbl-logo" />
              <div class="lbl-order-meta">
                <div class="lbl-order-no">${escapeHtml(order.orderNumber || '')}</div>
                <div class="lbl-order-sub">${escapeHtml(formatDate(order.createdAt))}</div>
                <span class="lbl-pay-badge">${escapeHtml(payMethod)} &middot; ${totalItems} ITEM${totalItems === 1 ? '' : 'S'}</span>
              </div>
            </header>

            <main class="to-block">
              <div class="section-pill">SHIP TO / DELIVER TO</div>
              <div class="to-name">${escapeHtml(addr.fullName || 'Customer')}</div>
              <div class="to-lines">${escapeHtml(streetLine)}</div>
              <div class="to-city">${escapeHtml(addr.city || '')}, ${escapeHtml(addr.state || '')}</div>
              <div class="to-pin-box">PIN: ${escapeHtml(addr.pincode || '')}</div>
              <div class="to-mobile">Ph: ${escapeHtml(addr.mobile || '')}</div>
              ${
                trackingId
                  ? `<div class="tracking-strip">
                      <span class="tracking-k">ST COURIER</span>
                      <span class="tracking-v">${escapeHtml(trackingId)}</span>
                    </div>`
                  : ''
              }
            </main>

            <div class="cut-divider"></div>

            <footer class="from-block">
              <div class="from-tag">RETURN ADDRESS (FROM)</div>
              <div class="from-name">${escapeHtml(STORE_FROM_ADDRESS.company)} &mdash; ${escapeHtml(STORE_FROM_ADDRESS.tagline)}</div>
              <div class="from-lines">${escapeHtml(STORE_FROM_ADDRESS.line1)}, ${escapeHtml(
        STORE_FROM_ADDRESS.line2
      )} &middot; Ph: ${escapeHtml(STORE_FROM_ADDRESS.phone)}</div>
              <div class="care-line">HANDLE WITH CARE &middot; NATURAL BOTANICAL SKINCARE &middot; ${escapeHtml(
                STORE_FROM_ADDRESS.website
              )}</div>
            </footer>
          </div>
        </section>
      `;
    })
    .join('');

  const html = `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>ORGION Shipping Labels (3x6)</title>
        <style>
          ${SHARED_3X6_STYLES}
          .label-sheet {
            padding: 0.14in;
            display: flex;
          }
          .label-frame {
            width: 100%;
            height: 100%;
            border: 1.5px solid #1C1C1C;
            border-radius: 8px;
            display: flex;
            flex-direction: column;
            overflow: hidden;
          }
          .lbl-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 10px 12px;
            background: #FAF8F5;
            border-bottom: 1.5px solid #1C1C1C;
          }
          .lbl-logo {
            height: 34px;
            width: auto;
            object-fit: contain;
            display: block;
          }
          .lbl-order-meta {
            text-align: right;
          }
          .lbl-order-no {
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 0.03em;
            color: #161614;
          }
          .lbl-order-sub {
            font-size: 9px;
            color: #555550;
            margin-top: 1px;
          }
          .lbl-pay-badge {
            display: inline-block;
            margin-top: 4px;
            padding: 2px 6px;
            border-radius: 4px;
            background: #2F5632;
            color: #FFFFFF;
            font-size: 8.5px;
            font-weight: 700;
            letter-spacing: 0.05em;
          }
          .to-block {
            flex: 1;
            padding: 14px 13px 10px;
            display: flex;
            flex-direction: column;
            justify-content: center;
          }
          .section-pill {
            display: inline-block;
            align-self: flex-start;
            font-size: 9px;
            font-weight: 800;
            letter-spacing: 0.12em;
            color: #2F5632;
            background: #E3F0E6;
            border: 1px solid #C6DEC9;
            padding: 2px 7px;
            border-radius: 4px;
            margin-bottom: 8px;
          }
          .to-name {
            font-size: 19px;
            font-weight: 800;
            line-height: 1.2;
            color: #111111;
            margin-bottom: 6px;
          }
          .to-lines {
            font-size: 13.5px;
            font-weight: 500;
            line-height: 1.4;
            color: #222220;
            margin-bottom: 5px;
          }
          .to-city {
            font-size: 14.5px;
            font-weight: 700;
            line-height: 1.3;
            color: #111111;
          }
          .to-pin-box {
            display: inline-block;
            align-self: flex-start;
            margin-top: 9px;
            padding: 4px 10px;
            border: 1.8px solid #111111;
            border-radius: 5px;
            font-size: 17px;
            font-weight: 800;
            letter-spacing: 0.06em;
            font-variant-numeric: tabular-nums;
          }
          .to-mobile {
            font-size: 14.5px;
            font-weight: 700;
            margin-top: 8px;
            color: #111111;
          }
          .tracking-strip {
            margin-top: 10px;
            padding: 5px 8px;
            border-radius: 5px;
            background: #FAF8F5;
            border: 1px solid #D8D4CC;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 10px;
          }
          .tracking-k {
            font-weight: 700;
            color: #555550;
            letter-spacing: 0.05em;
          }
          .tracking-v {
            font-family: monospace;
            font-weight: 800;
            color: #111111;
          }
          .cut-divider {
            border-top: 1.5px dashed #444444;
          }
          .from-block {
            background: #F7F5F2;
            padding: 9px 12px;
          }
          .from-tag {
            font-size: 8px;
            font-weight: 800;
            letter-spacing: 0.1em;
            color: #555550;
            margin-bottom: 2px;
          }
          .from-name {
            font-size: 11.5px;
            font-weight: 800;
            color: #161614;
          }
          .from-lines {
            font-size: 10px;
            color: #333330;
            margin-top: 2px;
            line-height: 1.3;
          }
          .care-line {
            margin-top: 6px;
            padding-top: 5px;
            border-top: 1px solid #E2DDD4;
            font-size: 7.5px;
            font-weight: 700;
            letter-spacing: 0.07em;
            color: #2F5632;
            text-align: center;
          }
        </style>
      </head>
      <body>${sheets}</body>
    </html>
  `;

  triggerDirectHtmlPrint(html, 'ORGION Shipping Labels');
}

export function printOrderInvoices(orders = []) {
  if (!orders.length) return;
  const logoUrl = escapeHtml(getBrandLogoUrl());

  const sheets = orders
    .map((order) => {
      let computedSubtotal = 0;
      const itemsHtml = (order.items || [])
        .map((item) => {
          const qty = Number(item.qty || 1);
          const price = Number(item.price || 0);
          const lineAmt = price * qty;
          computedSubtotal += lineAmt;
          return `
            <tr>
              <td class="item-name">${escapeHtml(item.name)}</td>
              <td class="qty-col">${escapeHtml(qty)}</td>
              <td class="num">${escapeHtml(formatINR(price))}</td>
              <td class="num amt-col">${escapeHtml(formatINR(lineAmt))}</td>
            </tr>
          `;
        })
        .join('');

      const subtotalAmt =
        order.subtotal !== undefined && order.subtotal !== null ? Number(order.subtotal) : computedSubtotal;
      const shippingCharge = Number(order.shippingCharge || 0);
      const shippingText = shippingCharge === 0 ? 'Free' : formatINR(shippingCharge);
      const couponDiscount = Number(order.couponDiscountAmount || order.discount || 0);
      const discountRowHtml =
        couponDiscount > 0
          ? `<div class="row discount-row">
              <span>${escapeHtml(order.couponCode ? `Coupon (${order.couponCode})` : 'Discount')}</span>
              <span>- ${escapeHtml(formatINR(couponDiscount))}</span>
            </div>`
          : '';
      const addr = order.addressSnapshot || {};
      const cityPin = [addr.city, addr.pincode].filter(Boolean).join(' - ');
      const payMethod = String(order.payment?.method || 'Online').toUpperCase();
      const payStatus = String(order.paymentStatus || 'PAID').toUpperCase();

      return `
        <section class="sheet invoice-sheet">
          <header class="inv-header">
            <img src="${logoUrl}" alt="ORGION" class="inv-logo" />
            <div class="inv-title">ORDER INVOICE &middot; THE SECRET GLOW</div>
          </header>

          <div class="inv-meta-card">
            <div class="meta-row">
              <div>
                <div class="meta-k">ORDER NUMBER</div>
                <div class="meta-v">${escapeHtml(order.orderNumber)}</div>
              </div>
              <div class="meta-right">
                <div class="meta-k">ORDER DATE</div>
                <div class="meta-v">${escapeHtml(formatDate(order.createdAt))}</div>
              </div>
            </div>
            <div class="meta-sep"></div>
            <div class="meta-row">
              <div>
                <div class="meta-k">BILL TO</div>
                <div class="meta-v">${escapeHtml(addr.fullName || 'Customer')}</div>
                ${cityPin ? `<div class="meta-sub">${escapeHtml(cityPin)}</div>` : ''}
              </div>
              <div class="meta-right">
                <div class="meta-k">PAYMENT</div>
                <div class="meta-pay">${escapeHtml(payMethod)} &middot; ${escapeHtml(payStatus)}</div>
              </div>
            </div>
          </div>

          <table class="inv-table">
            <thead>
              <tr>
                <th>Item</th>
                <th class="qty-col">Qty</th>
                <th class="num">Rate</th>
                <th class="num">Amt</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>

          <div class="inv-totals">
            <div class="row">
              <span>Subtotal</span>
              <span>${escapeHtml(formatINR(subtotalAmt))}</span>
            </div>
            <div class="row">
              <span>Shipping</span>
              <span class="${shippingCharge === 0 ? 'free-txt' : ''}">${escapeHtml(shippingText)}</span>
            </div>
            ${discountRowHtml}
            <div class="grand-box">
              <span>GRAND TOTAL</span>
              <span>${escapeHtml(formatINR(order.total))}</span>
            </div>
          </div>

          <footer class="inv-footer">
            <div class="thanks">Thank you for choosing ORGION.</div>
            <div class="support">${escapeHtml(STORE_FROM_ADDRESS.email)} &middot; ${escapeHtml(
        STORE_FROM_ADDRESS.phone
      )}</div>
          </footer>
        </section>
      `;
    })
    .join('');

  const html = `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>ORGION Invoices (3x6)</title>
        <style>
          ${SHARED_3X6_STYLES}
          .invoice-sheet {
            padding: 0.14in;
            display: flex;
            flex-direction: column;
            font-size: 10px;
          }
          .inv-header {
            text-align: center;
            background: #FAF8F5;
            border-bottom: 1px solid #E2DDD4;
            padding: 8px 6px 6px;
            margin: -0.14in -0.14in 8px;
          }
          .inv-logo {
            height: 36px;
            width: auto;
            margin: 0 auto;
            display: block;
            object-fit: contain;
          }
          .inv-title {
            font-size: 7.5px;
            font-weight: 800;
            letter-spacing: 0.1em;
            color: #2F5632;
            margin-top: 4px;
          }
          .inv-meta-card {
            background: #FAF8F5;
            border: 1px solid #E2DDD4;
            border-radius: 6px;
            padding: 7px 9px;
            margin-bottom: 8px;
          }
          .meta-row {
            display: flex;
            justify-content: space-between;
            gap: 8px;
          }
          .meta-right {
            text-align: right;
          }
          .meta-sep {
            border-top: 1px solid #E2DDD4;
            margin: 5px 0;
          }
          .meta-k {
            font-size: 7px;
            font-weight: 700;
            letter-spacing: 0.08em;
            color: #6B6B66;
          }
          .meta-v {
            font-size: 9.5px;
            font-weight: 700;
            color: #161614;
            margin-top: 1px;
          }
          .meta-sub {
            font-size: 8px;
            color: #555550;
          }
          .meta-pay {
            font-size: 8.5px;
            font-weight: 800;
            color: #2F5632;
            margin-top: 1px;
          }
          .inv-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 9.2px;
          }
          .inv-table thead tr {
            background: #2F5632;
            color: #FFFFFF;
          }
          .inv-table th {
            text-align: left;
            padding: 4.5px 4px;
            font-size: 7.8px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          .inv-table td {
            padding: 5px 4px;
            border-bottom: 1px solid #ECE8E1;
            vertical-align: top;
          }
          .inv-table tbody tr:nth-child(even) {
            background: #FAF8F5;
          }
          .inv-table .item-name {
            width: 44%;
            word-break: break-word;
            line-height: 1.25;
          }
          .inv-table .qty-col {
            width: 12%;
            text-align: center;
            white-space: nowrap;
          }
          .inv-table .num {
            width: 22%;
            text-align: right;
            white-space: nowrap;
            font-variant-numeric: tabular-nums;
          }
          .inv-table .amt-col {
            font-weight: 700;
          }
          .inv-totals {
            margin-top: auto;
            padding-top: 8px;
            font-variant-numeric: tabular-nums;
          }
          .inv-totals .row {
            display: flex;
            justify-content: space-between;
            padding: 2px 2px;
            font-size: 9.5px;
            color: #333330;
          }
          .inv-totals .free-txt,
          .inv-totals .discount-row {
            color: #2F5632;
            font-weight: 600;
          }
          .grand-box {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 5px;
            padding: 6px 8px;
            background: #E3F0E6;
            border: 1px solid #C6DEC9;
            border-radius: 5px;
            color: #2F5632;
            font-size: 11px;
            font-weight: 800;
          }
          .inv-footer {
            margin-top: 8px;
            padding-top: 6px;
            border-top: 1px dashed #D8D4CC;
            text-align: center;
          }
          .inv-footer .thanks {
            font-size: 8.8px;
            font-weight: 700;
            color: #2F5632;
          }
          .inv-footer .support {
            font-size: 7.5px;
            color: #6B6B66;
            margin-top: 2px;
          }
        </style>
      </head>
      <body>${sheets}</body>
    </html>
  `;

  triggerDirectHtmlPrint(html, 'ORGION Invoices');
}
