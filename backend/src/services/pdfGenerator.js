const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const config = require('../config/env');

function ensureDirectoryExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

async function generatePdf(order, department, templateType = 'standard') {
  const storagePath = path.resolve(config.pdf.storagePath);
  ensureDirectoryExists(storagePath);

  const timestamp = Date.now();
  const filename = `${order.order_number.replace('#', '')}_${department}_${templateType}_${timestamp}.pdf`;
  const filePath = path.join(storagePath, filename);

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ 
        size: 'A4',
        margin: 40
      });

      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);

      const departmentColors = {
        dm: '#1976D2',
        confectionery: '#FF9800',
        design: '#4CAF50'
      };

      const badgeColors = {
        standard: null,
        reprint: '#FF9800',
        'reprint-cancellation': '#F44336'
      };

      doc.rect(0, 0, doc.page.width, 80)
         .fill(departmentColors[department] || '#333');

      doc.fillColor('#FFFFFF')
         .fontSize(24)
         .font('Helvetica-Bold')
         .text(department.toUpperCase(), 40, 25);

      if (templateType !== 'standard') {
        const badgeText = templateType.toUpperCase();
        const badgeColor = badgeColors[templateType];
        
        doc.roundedRect(doc.page.width - 180, 20, 140, 30, 5)
           .fill(badgeColor);
        
        doc.fillColor('#FFFFFF')
           .fontSize(12)
           .text(badgeText, doc.page.width - 175, 28, { width: 130, align: 'center' });
      }

      doc.fillColor('#FFFFFF')
         .fontSize(14)
         .font('Helvetica')
         .text(`${order.order_number} • ${order.customer_name}`, 40, 50);

      let y = 100;

      doc.fillColor('#333')
         .fontSize(12)
         .font('Helvetica')
         .text(`Order Date: ${formatDate(order.order_created_at)}`, 40, y);
      y += 30;

      doc.moveTo(40, y).lineTo(doc.page.width - 40, y).stroke('#E0E0E0');
      y += 20;

      doc.fontSize(14)
         .font('Helvetica-Bold')
         .fillColor('#333')
         .text('Products', 40, y);
      y += 25;

      const lineItems = order.line_items || [];
      for (const item of lineItems) {
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text(item.title, 40, y, { width: 400 });
        
        const titleHeight = doc.heightOfString(item.title, { width: 400 });
        
        doc.fontSize(12)
           .font('Helvetica')
           .text(`x ${item.quantity}`, doc.page.width - 80, y);
        
        y += titleHeight + 5;

        if (item.variant_title) {
          doc.fontSize(10)
             .fillColor('#666')
             .text(`Variant: ${item.variant_title}`, 40, y);
          y += 15;
        }

        doc.fontSize(10)
           .fillColor('#666')
           .text(`Price: $${parseFloat(item.price).toFixed(2)}`, 40, y);
        y += 25;

        doc.fillColor('#333');
      }

      doc.moveTo(40, y).lineTo(doc.page.width - 40, y).stroke('#E0E0E0');
      y += 20;

      doc.fontSize(14)
         .font('Helvetica-Bold')
         .text('Notes', 40, y);
      y += 20;

      doc.fontSize(11)
         .font('Helvetica')
         .fillColor('#666')
         .text(order.notes || 'No notes from customer', 40, y, { width: doc.page.width - 80 });
      y += doc.heightOfString(order.notes || 'No notes from customer', { width: doc.page.width - 80 }) + 20;

      doc.moveTo(40, y).lineTo(doc.page.width - 40, y).stroke('#E0E0E0');
      y += 20;

      doc.fontSize(14)
         .font('Helvetica-Bold')
         .fillColor('#333')
         .text('Delivery Details', 40, y);
      y += 25;

      const deliveryDetails = [
        ['Delivery Date', order.delivery_date ? formatDateOnly(order.delivery_date) : '-'],
        ['Delivery Day', order.delivery_day || '-'],
        ['Delivery Time', order.delivery_time || '-'],
        ['Specific Delivery Time', order.specific_delivery_time || '-'],
        ['Delivery Link', order.delivery_link || '-'],
        ['Delivery Related', order.delivery_related || '-'],
        ['Product Related', order.product_related || '-'],
        ['Delivery Instructions', order.delivery_instructions || '-']
      ];

      for (const [label, value] of deliveryDetails) {
        doc.fontSize(10)
           .font('Helvetica-Bold')
           .fillColor('#333')
           .text(`${label}:`, 40, y);
        
        doc.font('Helvetica')
           .fillColor('#666')
           .text(value, 180, y, { width: doc.page.width - 220 });
        
        const valueHeight = doc.heightOfString(value, { width: doc.page.width - 220 });
        y += Math.max(15, valueHeight + 5);
      }

      y += 10;
      doc.moveTo(40, y).lineTo(doc.page.width - 40, y).stroke('#E0E0E0');
      y += 20;

      doc.fontSize(14)
         .font('Helvetica-Bold')
         .fillColor('#333')
         .text('Customer Information', 40, y);
      y += 25;

      doc.fontSize(11)
         .font('Helvetica')
         .text(order.customer_name, 40, y);
      y += 20;

      doc.fontSize(10)
         .font('Helvetica-Bold')
         .text('Contact:', 40, y);
      y += 15;

      doc.font('Helvetica')
         .fillColor('#666')
         .text(`Email: ${order.customer_email || 'Not provided'}`, 40, y);
      y += 15;
      doc.text(`Phone: ${order.customer_phone || 'No phone number'}`, 40, y);
      y += 25;

      doc.fontSize(10)
         .font('Helvetica-Bold')
         .fillColor('#333')
         .text('Shipping Address:', 40, y);
      y += 15;

      const address = order.shipping_address || {};
      const addressLines = [
        address.name || order.customer_name,
        address.address1,
        address.address2,
        [address.zip, address.city, address.province].filter(Boolean).join(' '),
        address.country
      ].filter(Boolean);

      doc.font('Helvetica')
         .fillColor('#666');
      
      for (const line of addressLines) {
        doc.text(line, 40, y);
        y += 15;
      }

      doc.end();

      writeStream.on('finish', () => {
        resolve({
          filename,
          path: filePath,
          relativePath: `/generated-pdfs/${filename}`
        });
      });

      writeStream.on('error', reject);

    } catch (error) {
      reject(error);
    }
  });
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatDateOnly(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

module.exports = {
  generatePdf
};
