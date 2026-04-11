import { v4 as uuidv4 } from 'uuid';
import { pool } from '../config/db.js';
import { generateKotPdf, getPdfPathFor } from './pdfGenerator.js';
import * as timelineService from './timelineService.js';
import {
  electronClientCount,
  emitToFrontend,
  getElectronNs,
} from '../socket/socketRegistry.js';

const DEPT_COL = {
  dm: 'dm_status',
  confectionery: 'confectionery_status',
  design: 'design_status',
};

async function loadOrder(orderId) {
  const [rows] = await pool.execute(`SELECT * FROM orders WHERE order_id = ?`, [orderId]);
  return rows[0] || null;
}

async function loadLineItems(orderId) {
  const [rows] = await pool.execute(
    `SELECT title, variant_title AS variant_title, quantity, price FROM order_line_items WHERE order_id = ?`,
    [orderId],
  );
  return rows;
}

async function getDeptStatus(orderId) {
  const [rows] = await pool.execute(
    `SELECT dm_status, confectionery_status, design_status FROM order_department_status WHERE order_id = ?`,
    [orderId],
  );
  return rows[0] || null;
}

async function setDeptStatus(orderId, department, status) {
  const col = DEPT_COL[department];
  if (!col) throw new Error('Invalid department');
  await pool.execute(`UPDATE order_department_status SET ${col} = ? WHERE order_id = ?`, [
    status,
    orderId,
  ]);
}

export async function ensurePdf(orderRow, lineItems, department, templateType) {
  const existing = await getPdfPathFor(orderRow.order_id, department, templateType);
  if (existing) return existing;
  return generateKotPdf(orderRow, lineItems, department, templateType);
}

async function findPrinterForDepartment(department) {
  const [rows] = await pool.execute(
    `SELECT printer_id, printer_name, machine_id, status, is_active, assigned_department
     FROM printers
     WHERE assigned_department = ? AND is_active = TRUE AND status = 'online'
     LIMIT 1`,
    [department],
  );
  return rows[0] || null;
}

export async function dispatchDepartmentPrint({
  orderId,
  department,
  templateType = 'standard',
  manual = false,
}) {
  const order = await loadOrder(orderId);
  if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });
  if (order.is_cancelled) throw Object.assign(new Error('Order cancelled'), { status: 400 });
  if (order.is_ignored) throw Object.assign(new Error('Order is ignored'), { status: 400 });

  const deptRow = await getDeptStatus(orderId);
  if (!deptRow) throw Object.assign(new Error('Department status missing'), { status: 500 });
  const current = deptRow[DEPT_COL[department]];
  if (current === 'NA') {
    throw Object.assign(new Error('Department not applicable'), { status: 400 });
  }

  const lineItems = await loadLineItems(orderId);

  const printer = await findPrinterForDepartment(department);
  if (!printer) {
    await setDeptStatus(orderId, department, 'FAILED');
    await timelineService.logEvent(
      orderId,
      'PRINTER_VALIDATION_FAILED',
      department,
      'FAILED',
      'Printer validation failed: no online printer for department',
    );
    emitToFrontend('order_status_update', {
      order_id: orderId,
      department,
      status: 'FAILED',
    });
    return {
      success: false,
      message: 'Printer validation failed: printer is offline',
      data: { order_id: orderId, department, status: 'FAILED' },
    };
  }

  let pdfPath;
  try {
    pdfPath = await ensurePdf(order, lineItems, department, templateType);
  } catch (e) {
    await setDeptStatus(orderId, department, 'FAILED');
    await timelineService.logEvent(
      orderId,
      'PRINT_RESULT',
      department,
      'FAILED',
      `PDF generation failed: ${e.message}`,
    );
    throw e;
  }

  const jobId = uuidv4();

  await pool.execute(
    `INSERT INTO print_jobs (job_id, order_id, department, printer_id, template_type, status)
     VALUES (?, ?, ?, ?, ?, 'QUEUED')`,
    [jobId, orderId, department, printer.printer_id, templateType],
  );

  await pool.execute(`UPDATE print_jobs SET status = 'IN-PROGRESS' WHERE job_id = ?`, [jobId]);
  await setDeptStatus(orderId, department, 'IN-PROGRESS');

  const eventType = manual ? 'MANUAL_PRINT_TRIGGERED' : 'PRINT_TRIGGERED';
  await timelineService.logEvent(
    orderId,
    eventType,
    department,
    'IN-PROGRESS',
    `Print job dispatched to printer ${printer.printer_name}`,
  );

  const pdfUrl = `/api/orders/${encodeURIComponent(orderId)}/departments/${department}/download-pdf`;

  const electronNs = getElectronNs();
  if (!electronNs || electronClientCount() === 0) {
    await pool.execute(
      `UPDATE print_jobs SET status = 'FAILED', error_message = ? WHERE job_id = ?`,
      ['Electron client not connected', jobId],
    );
    await setDeptStatus(orderId, department, 'FAILED');
    await timelineService.logEvent(
      orderId,
      'PRINT_RESULT',
      department,
      'FAILED',
      'Electron disconnected — print job failed',
    );
    emitToFrontend('order_status_update', {
      order_id: orderId,
      department,
      status: 'FAILED',
    });
    return {
      success: false,
      message: 'Printer validation failed: print agent not connected',
      data: { job_id: jobId, order_id: orderId, department, status: 'FAILED' },
    };
  }

  electronNs.emit('print_job', {
    job_id: jobId,
    order_id: orderId,
    department,
    printer_name: printer.printer_name,
    pdf_url: pdfUrl,
    template_type: templateType,
  });

  emitToFrontend('order_status_update', {
    order_id: orderId,
    department,
    status: 'IN-PROGRESS',
  });

  return {
    success: true,
    data: {
      job_id: jobId,
      order_id: orderId,
      department,
      printer: printer.printer_name,
      status: 'IN-PROGRESS',
    },
  };
}

export async function handlePrintStatusUpdate({ job_id, status, message, timestamp }) {
  const [jobs] = await pool.execute(`SELECT * FROM print_jobs WHERE job_id = ?`, [job_id]);
  const job = jobs[0];
  if (!job) return;

  const upper = String(status || '').toUpperCase();
  if (upper === 'CANCELLED') {
    await pool.execute(`UPDATE print_jobs SET status = 'CANCELLED', error_message = ? WHERE job_id = ?`, [
      message || '',
      job_id,
    ]);
    await timelineService.logEvent(
      job.order_id,
      'PRINT_CANCELLED',
      job.department,
      'CANCELLED',
      message || 'Print cancelled',
    );
    return;
  }

  if (upper === 'SUCCESS') {
    await pool.execute(`UPDATE print_jobs SET status = 'SUCCESS' WHERE job_id = ?`, [job_id]);
    await setDeptStatus(job.order_id, job.department, 'SUCCESS');
    await timelineService.logEvent(
      job.order_id,
      'PRINT_RESULT',
      job.department,
      'SUCCESS',
      message || 'Print completed successfully',
    );
  } else if (upper === 'FAILED') {
    await pool.execute(
      `UPDATE print_jobs SET status = 'FAILED', error_message = ? WHERE job_id = ?`,
      [message || 'Failed', job_id],
    );
    await setDeptStatus(job.order_id, job.department, 'FAILED');
    await timelineService.logEvent(
      job.order_id,
      'PRINT_RESULT',
      job.department,
      'FAILED',
      message || 'Print failed',
    );
  }

  emitToFrontend('order_status_update', {
    order_id: job.order_id,
    department: job.department,
    status: upper === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
  });
}

export async function cancelJobsForOrder(orderId) {
  const [jobs] = await pool.execute(
    `SELECT job_id FROM print_jobs WHERE order_id = ? AND status IN ('QUEUED','IN-PROGRESS')`,
    [orderId],
  );
  const electronNs = getElectronNs();
  for (const j of jobs) {
    if (electronNs) electronNs.emit('cancel_job', { job_id: j.job_id });
    await pool.execute(`UPDATE print_jobs SET status = 'CANCELLED' WHERE job_id = ?`, [j.job_id]);
  }
}
