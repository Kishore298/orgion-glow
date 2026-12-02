const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const { siteConfig } = require('../config/site.config');

const LOGO_PATH = path.resolve(__dirname, '../assets/orgion-logo.png');

/**
 * Generates a compact 3 × 6 inch (216 × 432 pt) branded ORGION Invoice PDF as a Buffer.
 */
function formatPdfMoney(amount) {
  const num = Number(amount || 0);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
  return `Rs. ${formatted}`;
}

function drawTableHeader(doc, yPos, colors) {
  doc.save();
  doc.roundedRect(12, yPos, 192, 15, 3).fill(colors.primaryDark);
  doc
    .fillColor('#FFFFFF')
    .font('Helvetica-Bold')
    .fontSize(6.8)
    .text('ITEM', 16, yPos + 4.5, { width: 82 })
    .text('QTY', 100, yPos + 4.5, { width: 18, align: 'center' })
    .text('RATE', 120, yPos + 4.5, { width: 38, align: 'right' })
    .text('AMT', 160, yPos + 4.5, { width: 40, align: 'right' });
  doc.restore();
  return yPos + 19;
}

function generateInvoicePdfBuffer(order) {
  return new Promise((resolve, reject) => {
    try {
      // 3 in x 6 in = 216 pt x 432 pt
      const doc = new PDFDocument({ size: [216, 432], margin: 12 });
      const chunks = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const colors = {
        primary: '#3D6B40',
        primaryDark: '#2F5632',
        primarySoft: '#E3F0E6',
        cream: '#FAF8F5',
        gold: '#C9A66B',
        muted: '#5D5D57',
        dark: '#161614',
        border: '#E2DDD4',
      };
      const usableWidth = 192; // 216 - 2*12
      const hasLogo = fs.existsSync(LOGO_PATH);

      // Brand Header Band
      doc.rect(0, 0, 216, 62).fill(colors.cream);

      if (hasLogo) {
        doc.image(LOGO_PATH, (216 - 50) / 2, 7, { width: 50 });
        doc
          .fillColor(colors.primaryDark)
          .font('Helvetica-Bold')
          .fontSize(6.5)
          .text('ORDER INVOICE  ·  THE SECRET GLOW', 12, 48.5, {
            align: 'center',
            width: usableWidth,
            characterSpacing: 0.7,
          });
      } else {
        doc
          .fillColor(colors.primaryDark)
          .font('Helvetica-Bold')
          .fontSize(14)
          .text(siteConfig.storeName || 'ORGION', 12, 14, {
            align: 'center',
            width: usableWidth,
            characterSpacing: 2,
          });
        doc
          .fillColor(colors.muted)
          .font('Helvetica')
          .fontSize(7.2)
          .text('ORDER INVOICE  ·  NAGERCOIL', 12, 34, { align: 'center', width: usableWidth });
      }

      doc.moveTo(0, 62).lineTo(216, 62).strokeColor(colors.border).lineWidth(0.8).stroke();

      // Order & Customer Meta Card
      const dateStr = new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      const addr = order.addressSnapshot || {};
      const payMethod = String(order.payment?.method || 'Online').toUpperCase();
      const payStatus = String(order.paymentStatus || 'PAID').toUpperCase();

      doc
        .roundedRect(12, 69, usableWidth, 52, 5)
        .fillAndStroke(colors.cream, colors.border);

      doc
        .fillColor(colors.muted)
        .font('Helvetica-Bold')
        .fontSize(5.8)
        .text('ORDER NUMBER', 18, 74, { width: 100 })
        .text('ORDER DATE', 120, 74, { width: 78, align: 'right' });

      doc
        .fillColor(colors.dark)
        .font('Helvetica-Bold')
        .fontSize(8)
        .text(String(order.orderNumber || ''), 18, 82, { width: 105 })
        .font('Helvetica')
        .fontSize(7.5)
        .text(dateStr, 125, 82.5, { width: 73, align: 'right' });

      doc.moveTo(18, 95).lineTo(198, 95).strokeColor(colors.border).lineWidth(0.5).stroke();

      const locationLine = [addr.city, addr.pincode].filter(Boolean).join(' - ');
      doc
        .fillColor(colors.muted)
        .font('Helvetica-Bold')
        .fontSize(5.8)
        .text('BILL TO', 18, 99, { width: 112 })
        .text('PAYMENT', 132, 99, { width: 66, align: 'right' });

      doc
        .fillColor(colors.dark)
        .font('Helvetica-Bold')
        .fontSize(7.2)
        .text(String(addr.fullName || 'Customer'), 18, 106.5, {
          width: 112,
          height: 9,
          ellipsis: true,
        });

      doc
        .fillColor(colors.primaryDark)
        .font('Helvetica-Bold')
        .fontSize(6.8)
        .text(`${payMethod} · ${payStatus}`, 128, 106.5, { width: 70, align: 'right' });

      if (locationLine) {
        doc
          .fillColor(colors.muted)
          .font('Helvetica')
          .fontSize(6)
          .text(locationLine, 18, 114.5, { width: 118, height: 8, ellipsis: true });
      }

      // Items Table
      let y = drawTableHeader(doc, 128, colors);
      let computedSubtotal = 0;

      for (let i = 0; i < (order.items || []).length; i += 1) {
        const item = order.items[i];
        const qty = Number(item.qty || 1);
        const unitPrice = Number(item.price || 0);
        const lineTotal = unitPrice * qty;
        computedSubtotal += lineTotal;

        const itemName = String(item.name || '');
        const textHeight = doc.heightOfString(itemName, { width: 82 });
        const rowHeight = Math.max(textHeight, 9) + 6;

        if (y + rowHeight > 335) {
          doc.addPage({ size: [216, 432], margin: 12 });
          y = drawTableHeader(doc, 14, colors);
        }

        if (i % 2 === 1) {
          doc.rect(12, y - 2, usableWidth, rowHeight).fill(colors.cream);
        }

        doc
          .fillColor(colors.dark)
          .font('Helvetica')
          .fontSize(7.2)
          .text(itemName, 16, y, { width: 82 });

        doc
          .font('Helvetica')
          .fontSize(7.2)
          .text(String(qty), 100, y, { width: 18, align: 'center' })
          .text(formatPdfMoney(unitPrice), 120, y, { width: 38, align: 'right' })
          .font('Helvetica-Bold')
          .text(formatPdfMoney(lineTotal), 160, y, { width: 40, align: 'right' });

        y += rowHeight;
        doc.moveTo(12, y - 2).lineTo(204, y - 2).strokeColor(colors.border).lineWidth(0.4).stroke();
      }

      // Totals Summary Block
      if (y > 320) {
        doc.addPage({ size: [216, 432], margin: 12 });
        y = 18;
      }

      y += 6;
      const drawSummaryRow = (label, value, valueColor = colors.dark) => {
        doc
          .fillColor(colors.muted)
          .font('Helvetica')
          .fontSize(7.5)
          .text(label, 84, y, { width: 64, align: 'right' });
        doc
          .fillColor(valueColor)
          .font('Helvetica-Bold')
          .fontSize(7.5)
          .text(value, 150, y, { width: 50, align: 'right' });
        y += 11.5;
      };

      const subtotalAmt =
        order.subtotal !== undefined && order.subtotal !== null
          ? Number(order.subtotal)
          : computedSubtotal;
      const shippingAmt = Number(order.shippingCharge || 0);
      const couponAmt = Number(order.couponDiscountAmount || order.discount || 0);

      drawSummaryRow('Subtotal', formatPdfMoney(subtotalAmt));
      drawSummaryRow(
        'Shipping',
        shippingAmt === 0 ? 'Free' : formatPdfMoney(shippingAmt),
        shippingAmt === 0 ? colors.primaryDark : colors.dark
      );
      if (couponAmt > 0) {
        drawSummaryRow(
          order.couponCode ? `Discount (${order.couponCode})` : 'Discount',
          `- ${formatPdfMoney(couponAmt)}`,
          colors.primaryDark
        );
      }

      y += 2;
      doc
        .roundedRect(12, y, usableWidth, 21, 4)
        .fillAndStroke(colors.primarySoft, '#C6DEC9');

      doc
        .fillColor(colors.primaryDark)
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .text('GRAND TOTAL', 18, y + 6, { width: 82 })
        .fontSize(9.5)
        .text(formatPdfMoney(order.total), 104, y + 5.5, { width: 94, align: 'right' });

      y += 28;

      // Footer
      const footerY = Math.min(395, Math.max(y + 4, 384));
      doc
        .moveTo(12, footerY - 5)
        .lineTo(204, footerY - 5)
        .dash(2, { space: 2 })
        .strokeColor(colors.border)
        .lineWidth(0.6)
        .stroke()
        .undash();

      doc
        .fillColor(colors.primaryDark)
        .font('Helvetica-Bold')
        .fontSize(7)
        .text('Thank you for choosing ORGION.', 12, footerY, {
          align: 'center',
          width: usableWidth,
        });

      doc
        .fillColor(colors.muted)
        .font('Helvetica')
        .fontSize(6)
        .text(
          `${siteConfig.supportEmail}  |  ${siteConfig.supportPhone}`,
          12,
          footerY + 10,
          { align: 'center', width: usableWidth }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = {
  generateInvoicePdfBuffer,
};
