import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import { env } from '../config/env.js';
import { query } from '../config/db.js';

const DEPT_LABEL = {
  dm: 'DM',
  confectionery: 'Confectionery',
  design: 'Design',
};

function badgeForTemplate(templateType) {
  if (templateType === 'reprint') return 'REPRINT';
  if (templateType === 'reprint-cancellation') return 'REPRINT-CANCELLATION';
  return null;
}

export async function ensurePdfDir() {
  await fs.promises.mkdir(env.pdfStoragePath, { recursive: true });
}

export async function generateDepartmentPdf(orderRow, lineItems, department, templateType) {
  await ensurePdfDir();
  const ts = Date.now();
  const safeNum = String(orderRow.order_number || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `${safeNum}_${department}_${templateType}_${ts}.pdf`;
  const fullPath = path.join(path.resolve(env.pdfStoragePath), filename);

  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  const stream = fs.createWriteStream(fullPath);
  doc.pipe(stream);

  const badge = badgeForTemplate(templateType);
  const header = `${DEPT_LABEL[department] || department}${badge ? `  [${badge}]` : ''}`;
  doc.fontSize(16).text(header, { continued: false });
  doc.moveDown(0.5);
  doc.fontSize(11).text(`#${String(orderRow.order_number).replace(/^#/, '')} • ${orderRow.customer_name}`);
  const oc = orderRow.order_created_at;
  doc.text(
    `${formatDate(oc)} at ${formatTime(oc)}`,
  );
  doc.moveDown();

  doc.fontSize(10).text('Line items', { underline: true });
  for (const li of lineItems) {
    doc.moveDown(0.3);
    doc.fontSize(10).text(`${li.title}${li.variant_title ? ` (${li.variant_title})` : ''}  x${li.quantity}`);
    doc.fontSize(9).fillColor('#444').text(`Price: ${li.price}`);
    doc.fillColor('#000');
  }
  doc.moveDown();

  doc.fontSize(10).text('Notes', { underline: true });
  doc.fontSize(9).text(orderRow.notes || 'No notes from customer');
  doc.moveDown();

  doc.fontSize(10).text('Additional details', { underline: true });
  doc.fontSize(9).text(`Delivery Date: ${orderRow.delivery_date ? formatYmd(orderRow.delivery_date) : '-'}`);
  doc.text(`Delivery Day: ${orderRow.delivery_day || '-'}`);
  doc.text(`Delivery Time: ${orderRow.delivery_time || '-'}`);
  doc.text(`Specific Delivery Time: ${orderRow.specific_delivery_time || '-'}`);
  doc.text(`Delivery Link: ${orderRow.delivery_link || '-'}`);
  doc.text(`Delivery Related: ${orderRow.delivery_related || '-'}`);
  doc.text(`Product Related: ${orderRow.product_related || '-'}`);
  doc.text(`Delivery instructions: ${orderRow.delivery_instructions || '-'}`);
  doc.moveDown();

  doc.fontSize(10).text('Customer', { underline: true });
  doc.fontSize(9).text(orderRow.customer_name);
  doc.moveDown(0.3);
  doc.fontSize(10).text('Contact information', { underline: true });
  let addr;
  try {
    addr = typeof orderRow.shipping_address === 'string' ? JSON.parse(orderRow.shipping_address) : orderRow.shipping_address;
  } catch {
    addr = {};
  }
  doc.fontSize(9).text(orderRow.customer_email || '-');
  doc.text(orderRow.customer_phone || 'No phone number');
  doc.moveDown(0.3);
  doc.fontSize(10).text('Shipping address', { underline: true });
  doc.fontSize(9).text(addr?.name || orderRow.customer_name || '');
  doc.text(addr?.address1 || '');
  if (addr?.address2) doc.text(addr.address2);
  doc.text(`${addr?.zip || ''} ${addr?.city || ''} ${addr?.province || ''}`.trim());
  doc.text(addr?.country || '');

  doc.end();

  await new Promise((resolve, reject) => {
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  await query(
    `INSERT INTO order_pdfs (order_id, department, template_type, pdf_path)
     VALUES (:orderId, :department, :templateType, :pdfPath)
     ON DUPLICATE KEY UPDATE pdf_path = VALUES(pdf_path), generated_at = CURRENT_TIMESTAMP`,
    {
      orderId: orderRow.order_id,
      department,
      templateType,
      pdfPath: fullPath,
    },
  );

  return fullPath;
}

function formatYmd(d) {
  if (!d) return '-';
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  const s = String(d);
  return s.length >= 10 ? s.slice(0, 10) : s;
}

function formatDate(dt) {
  const d = dt instanceof Date ? dt : new Date(dt);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toISOString().slice(0, 10);
}

function formatTime(dt) {
  const d = dt instanceof Date ? dt : new Date(dt);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toISOString().slice(11, 19) + 'Z';
}
