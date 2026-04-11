const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/db');
const env = require('../config/env');
const { generateDepartmentPdf } = require('./pdfGenerator');
const { logEvent } = require('./timelineService');

const DEPT_COL = {
  dm: 'dm_status',
  confectionery: 'confectionery_status',
  design: 'design_status',
};

async function getOrderRow(orderId) {
  const [rows] = await pool.execute('SELECT * FROM orders WHERE order_id = :orderId LIMIT 1', { orderId });
  return rows[0] || null;
}

async function getLineItems(orderId) {
  const [rows] = await pool.execute(
    'SELECT * FROM order_line_items WHERE order_id = :orderId',
    { orderId }
  );
  return rows;
}

async function getPrinterForDepartment(department) {
  const [rows] = await pool.execute(
    `SELECT printer_id, printer_name, machine_id, status, is_active
     FROM printers
     WHERE assigned_department = :department AND is_active = TRUE AND status = 'online'
     LIMIT 1`,
    { department }
  );
  return rows[0] || null;
}

async function setDepartmentStatus(orderId, department, status) {
  const col = DEPT_COL[department];
  if (!col) throw new Error('Invalid department');
  await pool.execute(`UPDATE order_department_status SET \`${col}\` = :status WHERE order_id = :orderId`, {
    status,
    orderId,
  });
}

async function upsertPdfRecord(orderId, department, templateType, pdfPath) {
  await pool.execute(
    `INSERT INTO order_pdfs (order_id, department, template_type, pdf_path)
     VALUES (:orderId, :department, :templateType, :pdfPath)
     ON DUPLICATE KEY UPDATE pdf_path = VALUES(pdf_path), generated_at = CURRENT_TIMESTAMP`,
    { orderId, department, templateType, pdfPath }
  );
}

async function findExistingPdf(orderId, department, templateType) {
  const [rows] = await pool.execute(
    `SELECT pdf_path FROM order_pdfs WHERE order_id = :orderId AND department = :department AND template_type = :tt LIMIT 1`,
    { orderId, department, tt: templateType }
  );
  if (!rows.length) return null;
  const p = rows[0].pdf_path;
  return fs.existsSync(p) ? p : null;
}

function emitFrontendStatus(app, orderId, department, status) {
  const io = app.get('ioFrontend');
  if (io) {
    io.emit('order_status_update', { order_id: orderId, department, status });
  }
}

async function dispatchPrintJob(app, { orderId, department, templateType, printerRow, jobId }) {
  const io = app.get('ioElectron');
  const pdfUrl = `/api/orders/${encodeURIComponent(orderId)}/departments/${department}/download-pdf?template=${encodeURIComponent(templateType)}`;
  const payload = {
    job_id: jobId,
    order_id: orderId,
    department,
    printer_name: printerRow.printer_name,
    pdf_url: pdfUrl,
    template_type: templateType.replace('reprint-cancellation', 'reprint-cancellation'),
  };
  if (io) {
    io.emit('print_job', payload);
  }
}

/**
 * @param {object} opts
 * @param {boolean} opts.manual - logs MANUAL_PRINT_TRIGGERED vs auto
 */
async function runPrintFlow(app, { orderId, department, templateType, manual }) {
  const order = await getOrderRow(orderId);
  if (!order) {
    const err = new Error('Order not found');
    err.status = 404;
    throw err;
  }
  if (order.is_ignored) {
    const err = new Error('Order is ignored');
    err.status = 400;
    throw err;
  }
  if (order.is_cancelled) {
    const err = new Error('Order is cancelled');
    err.status = 400;
    throw err;
  }

  const [odsRows] = await pool.execute(
    'SELECT * FROM order_department_status WHERE order_id = :orderId',
    { orderId }
  );
  const ods = odsRows[0];
  const col = DEPT_COL[department];
  if (!ods || ods[col] === 'NA') {
    const err = new Error('Department not applicable for this order');
    err.status = 400;
    throw err;
  }

  const printer = await getPrinterForDepartment(department);
  if (!printer) {
    await setDepartmentStatus(orderId, department, 'FAILED');
    await logEvent(
      orderId,
      'PRINTER_VALIDATION_FAILED',
      department,
      'FAILED',
      'Printer validation failed: no active online printer assigned'
    );
    emitFrontendStatus(app, orderId, department, 'FAILED');
    const err = new Error('Printer validation failed: printer is offline');
    err.status = 200;
    err.payload = { order_id: orderId, department, status: 'FAILED' };
    throw err;
  }

  const io = app.get('ioElectron');
  let sockets = [];
  if (io && typeof io.fetchSockets === 'function') {
    sockets = await io.fetchSockets();
  }
  if (!sockets.length) {
    await setDepartmentStatus(orderId, department, 'FAILED');
    await logEvent(
      orderId,
      'PRINTER_VALIDATION_FAILED',
      department,
      'FAILED',
      'Electron client not connected'
    );
    emitFrontendStatus(app, orderId, department, 'FAILED');
    const err = new Error('Printer validation failed: printer is offline');
    err.status = 200;
    err.payload = { order_id: orderId, department, status: 'FAILED' };
    throw err;
  }

  const lineItems = await getLineItems(orderId);
  const orderNumberForFile = String(order.order_number || 'order').replace(/[^a-zA-Z0-9_-]/g, '_');

  try {
    const existing = await findExistingPdf(orderId, department, templateType);
    if (!existing) {
      const { fullPath } = await generateDepartmentPdf({
        orderRow: order,
        lineItems,
        department,
        templateType,
        outputDir: env.pdfStoragePath,
        orderNumberForFile,
      });
      await upsertPdfRecord(orderId, department, templateType, fullPath);
      await logEvent(
        orderId,
        'PDF_GENERATED',
        department,
        null,
        `PDF generated for ${department} (${templateType})`
      );
    }
  } catch (e) {
    await setDepartmentStatus(orderId, department, 'FAILED');
    await logEvent(orderId, 'PRINTER_VALIDATION_FAILED', department, 'FAILED', `PDF error: ${e.message}`);
    emitFrontendStatus(app, orderId, department, 'FAILED');
    const err = new Error('PDF generation failed');
    err.status = 500;
    throw err;
  }

  const jobId = uuidv4();
  await pool.execute(
    `INSERT INTO print_jobs (job_id, order_id, department, printer_id, template_type, status)
     VALUES (:jobId, :orderId, :department, :printerId, :templateType, 'IN-PROGRESS')`,
    {
      jobId,
      orderId,
      department,
      printerId: printer.printer_id,
      templateType,
    }
  );

  await setDepartmentStatus(orderId, department, 'IN-PROGRESS');
  emitFrontendStatus(app, orderId, department, 'IN-PROGRESS');

  const eventType = manual ? 'MANUAL_PRINT_TRIGGERED' : 'PRINT_TRIGGERED';
  await logEvent(
    orderId,
    eventType,
    department,
    'IN-PROGRESS',
    `Print job dispatched to printer ${printer.printer_name}`
  );

  await dispatchPrintJob(app, {
    orderId,
    department,
    templateType,
    printerRow: printer,
    jobId,
  });

  return {
    job_id: jobId,
    order_id: orderId,
    department,
    printer: printer.printer_name.replace(/\s+/g, '_'),
    status: 'IN-PROGRESS',
  };
}

module.exports = {
  runPrintFlow,
  getOrderRow,
  getLineItems,
  setDepartmentStatus,
  emitFrontendStatus,
  DEPT_COL,
};
