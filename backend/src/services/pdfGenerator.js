import fs from 'fs/promises';
import { createWriteStream } from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import { env } from '../config/env.js';
import { pool } from '../config/db.js';

const DEPT_LABEL = {
  dm: 'DM',
  confectionery: 'Confectionery',
  design: 'Design',
};

function sanitizeFilePart(s) {
  return String(s).replace(/[^a-zA-Z0-9_-]/g, '_');
}

async function ensureDir() {
  await fs.mkdir(env.pdfStoragePath, { recursive: true });
}

export async function savePdfRecord(orderId, department, templateType, pdfPath) {
  await pool.execute(
    `INSERT INTO order_pdfs (order_id, department, template_type, pdf_path)
     VALUES (:orderId, :department, :templateType, :pdfPath)
     ON DUPLICATE KEY UPDATE pdf_path = VALUES(pdf_path), generated_at = CURRENT_TIMESTAMP`,
    { orderId, department, templateType, pdfPath },
  );
}

export async function generateKotPdf(orderRow, lineItems, department, templateType) {
  await ensureDir();
  const ts = Date.now();
  const baseName = `${sanitizeFilePart(orderRow.order_number)}_${department}_${templateType}_${ts}.pdf`;
  const fullPath = path.join(env.pdfStoragePath, baseName);

  const badge =
    templateType === 'reprint'
      ? 'REPRINT'
      : templateType === 'reprint-cancellation'
        ? 'REPRINT-CANCELLATION'
        : null;

  await new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const stream = createWriteStream(fullPath);
    doc.pipe(stream);

    const deptTitle = DEPT_LABEL[department] || department;
    doc.fontSize(16).text(`${deptTitle}${badge ? `  [${badge}]` : ''}`, { continued: false });
    doc.moveDown(0.5);
    doc
      .fontSize(12)
      .text(`${orderRow.order_number} • ${orderRow.customer_name}`);
    doc.text(
      `${formatDt(orderRow.order_created_at)}`,
    );
    doc.moveDown();

    for (const li of lineItems) {
      doc.fontSize(11).text(`${li.title}  x${li.quantity}`);
      if (li.variant_title) doc.fontSize(10).fillColor('#444').text(li.variant_title);
      doc.fillColor('#000').fontSize(10).text(`Price: ${li.price}`);
      doc.moveDown(0.3);
    }

    doc.moveDown();
    doc.fontSize(11).text('Notes');
    doc.fontSize(10).text(orderRow.notes || 'No notes from customer');

    doc.moveDown();
    doc.fontSize(11).text('Additional details');
    doc.fontSize(10).text(`Delivery Date: ${orderRow.delivery_date || '-'}`);
    doc.text(`Delivery Day: ${orderRow.delivery_day || '-'}`);
    doc.text(`Delivery Time: ${orderRow.delivery_time || '-'}`);
    doc.text(`Specific Delivery Time: ${orderRow.specific_delivery_time || '-'}`);
    doc.text(`Delivery Link: ${orderRow.delivery_link || '-'}`);
    doc.text(`Delivery Related: ${orderRow.delivery_related || '-'}`);
    doc.text(`Product Related: ${orderRow.product_related || '-'}`);
    doc.text(`Delivery instructions: ${orderRow.delivery_instructions || '-'}`);

    doc.moveDown();
    doc.fontSize(11).text('Customer');
    doc.fontSize(10).text(orderRow.customer_name);
    doc.moveDown(0.3);
    doc.fontSize(10).text('Contact information');
    doc.text(orderRow.customer_email || '');
    doc.text(orderRow.customer_phone || 'No phone number');

    doc.moveDown();
    doc.fontSize(11).text('Shipping address');
    let addr = orderRow.shipping_address;
    if (typeof addr === 'string') {
      try {
        addr = JSON.parse(addr);
      } catch {
        addr = {};
      }
    }
    if (addr && typeof addr === 'object') {
      doc.fontSize(10).text(addr.name || '');
      doc.text(addr.address1 || '');
      doc.text(addr.address2 || '');
      doc.text(`${addr.zip || ''} ${addr.city || ''} ${addr.province || ''}`.trim());
      doc.text(addr.country || '');
    }

    doc.end();
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  await savePdfRecord(orderRow.order_id, department, templateType, fullPath);
  return fullPath;
}

function formatDt(v) {
  if (!v) return '';
  const d = v instanceof Date ? v : new Date(v);
  return d.toISOString().replace('T', ' ').slice(0, 16);
}

export async function getPdfPathFor(orderId, department, templateType) {
  const [rows] = await pool.execute(
    `SELECT pdf_path FROM order_pdfs WHERE order_id = ? AND department = ? AND template_type = ?`,
    [orderId, department, templateType],
  );
  return rows[0]?.pdf_path || null;
}
