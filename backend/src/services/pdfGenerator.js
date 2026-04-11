const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const env = require('../config/env');

const DEPT_LABEL = {
  dm: 'DM',
  confectionery: 'Confectionery',
  design: 'Design',
};

const BADGE = {
  standard: '',
  reprint: 'REPRINT',
  'reprint-cancellation': 'REPRINT-CANCELLATION',
};

function formatOrderTime(dt) {
  if (!dt) return '';
  const d = dt instanceof Date ? dt : new Date(dt);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function formatOrderDate(dt) {
  if (!dt) return '';
  const d = dt instanceof Date ? dt : new Date(dt);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN');
}

async function generateDepartmentPdf({
  orderRow,
  lineItems,
  department,
  templateType,
  outputDir,
  orderNumberForFile,
}) {
  await fs.promises.mkdir(outputDir, { recursive: true });

  const ts = Date.now();
  const safeDept = department;
  const filename = `${orderNumberForFile}_${safeDept}_${templateType}_${ts}.pdf`;
  const fullPath = path.join(outputDir, filename);

  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  const stream = fs.createWriteStream(fullPath);
  doc.pipe(stream);

  const badge = BADGE[templateType] || '';
  const header = `${DEPT_LABEL[department] || department}${badge ? `  [${badge}]` : ''}`;
  doc.fontSize(14).text(header, { continued: false });
  doc.moveDown(0.5);

  const cust = orderRow.customer_name || '';
  doc.fontSize(11).text(`${orderRow.order_number} • ${cust}`);
  const oca = orderRow.order_created_at;
  doc.text(`${formatOrderDate(oca)} at ${formatOrderTime(oca)}`);
  doc.moveDown();

  doc.moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).stroke();
  doc.moveDown();

  for (const li of lineItems) {
    const title = li.title || '';
    const variant = li.variant_title || '';
    const qty = li.quantity || 0;
    const price = li.price != null ? String(li.price) : '';
    doc.fontSize(10).text(`${title}  x${qty}`, { continued: false });
    if (variant) doc.text(variant, { indent: 12 });
    doc.text(`Price: ${price}`);
    doc.moveDown(0.3);
  }

  doc.moveDown();
  doc.fontSize(10).text('Notes', { underline: true });
  doc.text(orderRow.notes && String(orderRow.notes).trim() ? orderRow.notes : 'No notes from customer');
  doc.moveDown();

  doc.text('Additional details', { underline: true });
  doc.text(`Delivery Date: ${orderRow.delivery_date ? formatOrderDate(orderRow.delivery_date) : '-'}`);
  doc.text(`Delivery Day: ${orderRow.delivery_day || '-'}`);
  doc.text(`Delivery Time: ${orderRow.delivery_time || '-'}`);
  doc.text(`Specific Delivery Time: ${orderRow.specific_delivery_time || '-'}`);
  doc.text(`Delivery Link: ${orderRow.delivery_link || '-'}`);
  doc.text(`Delivery Related: ${orderRow.delivery_related || '-'}`);
  doc.text(`Product Related: ${orderRow.product_related || '-'}`);
  doc.text(`Delivery instructions: ${orderRow.delivery_instructions || '-'}`);
  doc.moveDown();

  doc.text('Customer', { underline: true });
  doc.text(orderRow.customer_name || '');
  doc.moveDown(0.3);
  doc.text('Contact information');
  doc.text(orderRow.customer_email || '');
  doc.text(orderRow.customer_phone || 'No phone number');
  doc.moveDown();

  doc.text('Shipping address', { underline: true });
  let addr = orderRow.shipping_address;
  if (typeof addr === 'string') {
    try {
      addr = JSON.parse(addr);
    } catch {
      addr = {};
    }
  }
  if (addr && typeof addr === 'object') {
    doc.text(addr.name || '');
    doc.text(addr.address1 || '');
    if (addr.address2) doc.text(addr.address2);
    doc.text(`${addr.zip || ''} ${addr.city || ''} ${addr.province || ''}`.trim());
    doc.text(addr.country || '');
  }

  doc.end();

  await new Promise((resolve, reject) => {
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  return { fullPath, filename };
}

module.exports = { generateDepartmentPdf };
