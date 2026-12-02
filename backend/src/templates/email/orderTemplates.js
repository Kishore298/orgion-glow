const { renderEmailLayout } = require('./layout');
const { siteConfig, getPrimaryCustomerUrl } = require('../../config/site.config');
const { formatINR } = require('../../utils/currency');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildOrderUrls(order) {
  const baseUrl = getPrimaryCustomerUrl();
  const orderRef = order.orderNumber || order._id;
  return {
    orderUrl: `${baseUrl}/account/orders/${orderRef}`,
    invoiceUrl: `${baseUrl}/account/orders/${orderRef}?invoice=1`,
    rateUrl: `${baseUrl}/account/orders/${orderRef}#rate`,
  };
}

function buildOrderMetaStripHtml(order) {
  const paymentMethod = escapeHtml(String(order.payment?.method || 'Online').toUpperCase());
  const orderNumber = escapeHtml(order.orderNumber || '');
  const orderDate = new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FDFBF8;border:1px solid #E5DFD3;border-radius:10px;margin:16px 0 0;">
    <tr>
      <td class="meta-cell" style="padding:11px 12px;width:44%;vertical-align:top;">
        <p style="margin:0 0 3px;font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;color:#7A776F;font-weight:700;">Order No.</p>
        <p style="margin:0;font-size:12.5px;font-weight:700;color:#213D23;word-break:break-word;">${orderNumber}</p>
      </td>
      <td class="meta-cell" style="padding:11px 12px;width:34%;vertical-align:top;border-left:1px solid #E5DFD3;">
        <p style="margin:0 0 3px;font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;color:#7A776F;font-weight:700;">Order Date</p>
        <p style="margin:0;font-size:12.5px;font-weight:600;color:#1C1C1C;white-space:nowrap;">${escapeHtml(orderDate)}</p>
      </td>
      <td class="meta-cell" style="padding:11px 12px;width:22%;vertical-align:top;border-left:1px solid #E5DFD3;">
        <p style="margin:0 0 3px;font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;color:#7A776F;font-weight:700;">Payment</p>
        <p style="margin:0;font-size:12.5px;font-weight:600;color:#1C1C1C;white-space:nowrap;">${paymentMethod}</p>
      </td>
    </tr>
  </table>`;
}

function buildStatusProgressHtml(status) {
  const steps = [
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'processing', label: 'Packing' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'out_for_delivery', label: 'Out for Delivery' },
    { key: 'delivered', label: 'Delivered' },
  ];
  const activeIdx = steps.findIndex((s) => s.key === status);
  if (activeIdx === -1) return '';

  const cells = steps
    .map((step, idx) => {
      const reached = idx <= activeIdx;
      const isCurrent = idx === activeIdx;
      const bg = isCurrent ? '#2F5632' : reached ? '#E3F0E6' : '#F7F5F2';
      const border = reached ? '#2F5632' : '#E2DDD4';
      const color = isCurrent ? '#FFFFFF' : reached ? '#213D23' : '#8B8880';
      const mark = reached ? '&#10003; ' : '';
      return `<td align="center" style="padding:2px;width:20%;">
        <div style="background-color:${bg};border:1px solid ${border};border-radius:6px;padding:6px 2px;font-size:9.5px;font-weight:${isCurrent ? '700' : '600'};color:${color};line-height:1.25;">
          ${mark}${step.label}
        </div>
      </td>`;
    })
    .join('');

  return `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:16px 0 4px;">
    <tr>${cells}</tr>
  </table>`;
}

function buildTrackingCardHtml(trackingId, { detailed = false } = {}) {
  if (!trackingId) return '';
  return `
  <div style="background-color:#E3F0E6;border:1px solid #C6DEC9;border-left:4px solid #2F5632;border-radius:10px;padding:16px 20px;margin:18px 0;">
    <p style="margin:0 0 4px;font-size:10.5px;letter-spacing:0.1em;text-transform:uppercase;color:#213D23;font-weight:700;">ST Courier Tracking Number</p>
    <p style="margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:20px;font-weight:700;color:#213D23;letter-spacing:0.05em;">${escapeHtml(trackingId)}</p>
    <p style="margin:8px 0 0;font-size:12.5px;line-height:1.5;color:#213D23;">
      ${
        detailed
          ? 'Paste your tracking ID on ST Courier if it isn&rsquo;t pre-filled: '
          : 'Track live shipment status on ST Courier: '
      }
      <a href="${siteConfig.stCourierTrackingUrl}" target="_blank" style="color:#213D23;font-weight:700;text-decoration:underline;">${siteConfig.stCourierTrackingUrl}</a>
    </p>
  </div>`;
}

function buildItemsTableHtml(order) {
  let computedSubtotal = 0;
  const rows = (order.items || [])
    .map((item) => {
      const qty = Number(item.qty || 1);
      const unitPrice = Number(item.price || 0);
      const lineTotal = unitPrice * qty;
      computedSubtotal += lineTotal;
      return `
      <tr>
        <td style="padding:11px 0;border-bottom:1px solid #ECE7DE;font-size:14px;color:#1C1C1C;line-height:1.4;">
          <div style="font-weight:600;color:#1C1C1C;">${escapeHtml(item.name)}</div>
          <div style="font-size:12px;color:#6B6B66;margin-top:2px;">Qty ${qty} &middot; ${formatINR(unitPrice)} each</div>
        </td>
        <td align="right" style="padding:11px 0;border-bottom:1px solid #ECE7DE;font-size:14px;color:#1C1C1C;font-weight:600;white-space:nowrap;vertical-align:top;">
          ${formatINR(lineTotal)}
        </td>
      </tr>`;
    })
    .join('');

  const subtotalAmt =
    order.subtotal !== undefined && order.subtotal !== null ? Number(order.subtotal) : computedSubtotal;
  const discountAmt = Number(order.couponDiscountAmount || order.discount || 0);

  const discountRow =
    discountAmt > 0
      ? `<tr>
          <td style="padding:7px 0 3px;font-size:13px;color:#213D23;">Discount${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ''}</td>
          <td align="right" style="padding:7px 0 3px;font-size:13px;color:#213D23;font-weight:600;white-space:nowrap;">-${formatINR(discountAmt)}</td>
        </tr>`
      : '';

  const shippingValue =
    Number(order.shippingCharge || 0) === 0
      ? '<span style="color:#213D23;font-weight:600;">Free</span>'
      : formatINR(order.shippingCharge);

  return `
  <div style="background-color:#FDFBF8;border:1px solid #E5DFD3;border-radius:10px;padding:18px 20px;margin:18px 0;">
    <p style="margin:0 0 8px;font-size:10.5px;letter-spacing:0.1em;text-transform:uppercase;color:#7A776F;font-weight:700;">Order Summary &middot; ${escapeHtml(order.orderNumber)}</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      ${rows}
      <tr>
        <td style="padding:10px 0 3px;font-size:13px;color:#6B6B66;">Subtotal</td>
        <td align="right" style="padding:10px 0 3px;font-size:13px;color:#1C1C1C;white-space:nowrap;">${formatINR(subtotalAmt)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0 6px;font-size:13px;color:#6B6B66;">Shipping</td>
        <td align="right" style="padding:4px 0 6px;font-size:13px;color:#1C1C1C;white-space:nowrap;">${shippingValue}</td>
      </tr>
      ${discountRow}
      <tr>
        <td style="padding:11px 0 0;border-top:1px solid #DDD6C9;font-size:15px;font-weight:700;color:#1C1C1C;">Total</td>
        <td align="right" style="padding:11px 0 0;border-top:1px solid #DDD6C9;font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:700;color:#213D23;white-space:nowrap;">${formatINR(order.total)}</td>
      </tr>
    </table>
  </div>`;
}

function buildAddressHtml(order) {
  const a = order.addressSnapshot || {};
  return `
  <div style="background-color:#FDFBF8;border:1px solid #E5DFD3;border-radius:10px;padding:16px 20px;margin:16px 0 0;font-size:13px;line-height:1.65;color:#1C1C1C;">
    <p style="margin:0 0 6px;font-size:10.5px;letter-spacing:0.1em;text-transform:uppercase;color:#7A776F;font-weight:700;">Shipping Address</p>
    <strong>${escapeHtml(a.fullName)}</strong> &middot; ${escapeHtml(a.mobile)}<br/>
    ${escapeHtml(a.line1)}${a.line2 ? ', ' + escapeHtml(a.line2) : ''}${a.landmark ? ', Near ' + escapeHtml(a.landmark) : ''}<br/>
    ${escapeHtml(a.city)}, ${escapeHtml(a.state)} &ndash; ${escapeHtml(a.pincode)}
  </div>`;
}

function orderConfirmedTemplate({ order, customerName, logoSrc }) {
  const { orderUrl, invoiceUrl } = buildOrderUrls(order);
  const subject = `Order Confirmed: ${order.orderNumber} — ORGION`;

  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#1C1C1C;">
      Namaste ${escapeHtml(customerName || order.addressSnapshot?.fullName || 'Friend')},
    </p>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#555550;">
      Thank you for choosing ORGION. Your order <strong>${escapeHtml(order.orderNumber)}</strong> is confirmed, and our artisans are carefully preparing your small-batch botanical formulations.
    </p>
    ${buildOrderMetaStripHtml(order)}
    ${buildItemsTableHtml(order)}
    ${buildAddressHtml(order)}
  `;

  const text = [
    `ORGION — Order Confirmed (${order.orderNumber})`,
    `Thank you ${customerName || ''}! Your payment of ${formatINR(order.total)} is confirmed.`,
    ...order.items.map((i) => `- ${i.name} x ${i.qty}: ${formatINR(i.price * i.qty)}`),
    `Total: ${formatINR(order.total)}`,
    `View order: ${orderUrl}`,
    `Download invoice: ${invoiceUrl}`,
  ].join('\n');

  return {
    subject,
    html: renderEmailLayout({
      preheader: `Your ORGION order ${order.orderNumber} is confirmed.`,
      eyebrow: 'Order Confirmed',
      heading: 'Order Successfully Placed',
      bodyHtml,
      ctaLabel: 'View Order Details',
      ctaUrl: orderUrl,
      secondaryLabel: 'Download Invoice',
      secondaryUrl: invoiceUrl,
      logoSrc,
    }),
    text,
  };
}

function orderStatusChangedTemplate({ order, newStatus, customerName, refundAmount, logoSrc }) {
  const { orderUrl, rateUrl } = buildOrderUrls(order);
  const trackingId = order.tracking?.trackingId;

  const copyMap = {
    processing: {
      eyebrow: 'Order Update',
      subject: `Preparing Your Order ${order.orderNumber} — ORGION`,
      heading: 'Your Rituals Are Being Hand-Packed',
      lead: `Your order ${order.orderNumber} is now being freshly packed in small batches at our workshop.`,
      ctaLabel: 'View Order',
      ctaUrl: orderUrl,
    },
    shipped: {
      eyebrow: 'Shipped',
      subject: `Shipped: Order ${order.orderNumber} is on its way — ORGION`,
      heading: 'Your ORGION Order Has Shipped',
      lead: `Wonderful news! Your order ${order.orderNumber} has been dispatched via ST Courier.`,
      ctaLabel: trackingId ? 'Track Your Order' : 'View Order',
      ctaUrl: orderUrl,
    },
    out_for_delivery: {
      eyebrow: 'Out for Delivery',
      subject: `Out for Delivery: ${order.orderNumber} — ORGION`,
      heading: 'Arriving Soon',
      lead: `Your ORGION package (${order.orderNumber}) is out for delivery today. Please keep your phone accessible.`,
      ctaLabel: 'View Order',
      ctaUrl: orderUrl,
    },
    delivered: {
      eyebrow: 'Delivered',
      subject: `Delivered: How did you like your ORGION order ${order.orderNumber}?`,
      heading: 'Your Order Has Been Delivered',
      lead: `Your order ${order.orderNumber} has arrived. We hope your skin and lips love every drop of our botanical care!`,
      ctaLabel: 'Rate Your Products',
      ctaUrl: rateUrl,
    },
    cancelled: {
      eyebrow: 'Order Cancelled',
      subject: `Order Cancelled: ${order.orderNumber} — ORGION`,
      heading: 'Order Cancelled',
      lead: `Your order ${order.orderNumber} has been cancelled. If a payment was made, any applicable refund will be processed shortly.`,
      ctaLabel: 'View Order',
      ctaUrl: orderUrl,
    },
    refund_processed: {
      eyebrow: 'Refund Processed',
      subject: `Refund Processed: ${order.orderNumber} — ORGION`,
      heading: 'Your Refund Has Been Processed',
      lead: `A refund of ${formatINR(refundAmount || order.total)} for order ${order.orderNumber} has been processed. It typically reflects in 5–7 business days.`,
      ctaLabel: 'View Order',
      ctaUrl: orderUrl,
    },
  };

  const meta = copyMap[newStatus] || {
    eyebrow: 'Order Update',
    subject: `Order Update (${order.orderNumber}) — ORGION`,
    heading: `Order Status: ${String(newStatus).replace(/_/g, ' ')}`,
    lead: `Your order ${order.orderNumber} status has been updated to ${String(newStatus).replace(/_/g, ' ')}.`,
    ctaLabel: 'View Order',
    ctaUrl: orderUrl,
  };

  const trackingBlock =
    trackingId && (newStatus === 'shipped' || newStatus === 'out_for_delivery')
      ? buildTrackingCardHtml(trackingId)
      : '';

  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#1C1C1C;">
      Namaste ${escapeHtml(customerName || order.addressSnapshot?.fullName || 'Friend')},
    </p>
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#555550;">${escapeHtml(meta.lead)}</p>
    ${buildStatusProgressHtml(newStatus)}
    ${trackingBlock}
    ${buildItemsTableHtml(order)}
  `;

  const text = [
    meta.heading,
    meta.lead,
    trackingId ? `ST Courier Tracking ID: ${trackingId} (${siteConfig.stCourierTrackingUrl})` : '',
    `${meta.ctaLabel}: ${meta.ctaUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    subject: meta.subject,
    html: renderEmailLayout({
      preheader: meta.lead,
      eyebrow: meta.eyebrow,
      heading: meta.heading,
      bodyHtml,
      ctaLabel: meta.ctaLabel,
      ctaUrl: meta.ctaUrl,
      logoSrc,
    }),
    text,
  };
}

function trackingUpdatedTemplate({ order, customerName, alsoShipped = false, logoSrc }) {
  const { orderUrl } = buildOrderUrls(order);
  const trackingId = order.tracking?.trackingId || '';
  const heading = alsoShipped ? 'Your ORGION Order Has Shipped' : 'Tracking Details Updated';
  const subject = alsoShipped
    ? `Shipped & Tracking Added: ${order.orderNumber} — ORGION`
    : `Tracking Updated for Order ${order.orderNumber} — ORGION`;

  const lead = alsoShipped
    ? `Your order ${order.orderNumber} has been marked as shipped and dispatched via ST Courier.`
    : `Your ST Courier tracking ID for order ${order.orderNumber} has been updated.`;

  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#1C1C1C;">
      Namaste ${escapeHtml(customerName || order.addressSnapshot?.fullName || 'Friend')},
    </p>
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#555550;">${escapeHtml(lead)}</p>
    ${alsoShipped ? buildStatusProgressHtml('shipped') : ''}
    ${buildTrackingCardHtml(trackingId, { detailed: true })}
    ${buildItemsTableHtml(order)}
  `;

  const text = [
    heading,
    lead,
    `ST Courier Tracking ID: ${trackingId}`,
    `Track at: ${siteConfig.stCourierTrackingUrl}`,
    `View Order: ${orderUrl}`,
  ].join('\n');

  return {
    subject,
    html: renderEmailLayout({
      preheader: `ST Courier Tracking ID: ${trackingId}`,
      eyebrow: alsoShipped ? 'Shipped & Tracked' : 'Tracking Update',
      heading,
      bodyHtml,
      ctaLabel: 'Track Your Order',
      ctaUrl: orderUrl,
      logoSrc,
    }),
    text,
  };
}

function paymentFailedTemplate({ order, customerName, logoSrc }) {
  const { orderUrl } = buildOrderUrls(order);
  const subject = `Payment Unsuccessful for Order ${order.orderNumber} — ORGION`;
  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#1C1C1C;">
      Namaste ${escapeHtml(customerName || order.addressSnapshot?.fullName || 'Friend')},
    </p>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#555550;">
      We noticed the payment for order <strong>${escapeHtml(order.orderNumber)}</strong> (${formatINR(order.total)}) could not be completed.
    </p>
    <div style="background-color:#FFF9EE;border:1px solid #E9D8B4;border-left:3px solid #C9A66B;border-radius:12px;padding:16px 20px;margin:16px 0;font-size:13px;line-height:1.6;color:#5A4B2C;">
      <strong>Was any amount debited?</strong><br />
      If a debit occurred during this attempt, your bank normally reverses it automatically within <strong>3–5 business days</strong>. You can safely review or re-order from your account below.
    </div>
  `;
  return {
    subject,
    html: renderEmailLayout({
      preheader: `Payment incomplete for ${order.orderNumber}.`,
      eyebrow: 'Payment Notice',
      heading: 'Payment Could Not Be Completed',
      bodyHtml,
      ctaLabel: 'View Order Details',
      ctaUrl: orderUrl,
      logoSrc,
    }),
    text: `Payment unsuccessful for order ${order.orderNumber}. View details: ${orderUrl}`,
  };
}

function ratingReminderTemplate({ order, customerName, unratedItems = [], logoSrc }) {
  const { rateUrl } = buildOrderUrls(order);
  const itemsToShow = unratedItems.length > 0 ? unratedItems : order.items || [];
  const itemListHtml = itemsToShow
    .map(
      (item) => `
      <tr>
        <td style="padding:9px 0;border-bottom:1px solid #ECE8E1;font-size:14px;color:#1C1C1C;">
          <span style="color:#C9A66B;margin-right:8px;">&#9733;</span>${escapeHtml(item.name)}
        </td>
      </tr>`
    )
    .join('');

  const subject = `Share your review for ORGION order ${order.orderNumber}`;
  const heading = 'How Are Your ORGION Formulations?';
  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#1C1C1C;">
      Namaste ${escapeHtml(customerName || order.addressSnapshot?.fullName || 'Friend')},
    </p>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#555550;">
      We hope you have been enjoying your botanical rituals from order <strong>${escapeHtml(order.orderNumber)}</strong>. If you have a moment, we would love to hear how they felt for your skin and lips.
    </p>
    <div style="background-color:#F7F5F2;border:1px solid #ECE8E1;border-radius:12px;padding:16px 20px;margin:18px 0;">
      <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#6B6B66;font-weight:700;">Waiting for Your Rating</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
        ${itemListHtml}
      </table>
    </div>
    <p style="margin:0;font-size:13px;line-height:1.5;color:#6B6B66;">
      Thank you for helping our herbal community with your honest feedback!
    </p>
  `;

  const text = [
    `Namaste ${customerName || order.addressSnapshot?.fullName || 'Friend'},`,
    `We'd love your rating for your ORGION order ${order.orderNumber}:`,
    ...itemsToShow.map((i) => `- ${i.name}`),
    `Rate now: ${rateUrl}`,
  ].join('\n');

  return {
    subject,
    html: renderEmailLayout({
      preheader: `Tell us what you think of your ORGION order ${order.orderNumber}.`,
      eyebrow: 'Share Your Experience',
      heading,
      bodyHtml,
      ctaLabel: 'Rate Your Products',
      ctaUrl: rateUrl,
      logoSrc,
    }),
    text,
  };
}

module.exports = {
  orderConfirmedTemplate,
  orderStatusChangedTemplate,
  trackingUpdatedTemplate,
  paymentFailedTemplate,
  ratingReminderTemplate,
};
