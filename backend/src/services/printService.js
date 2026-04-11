import { v4 as uuidv4 } from 'uuid';
import { query } from '../config/db.js';
import { generateDepartmentPdf } from './pdfGenerator.js';
import { logTimeline } from './timelineService.js';
import { DEPTS } from './ruleEngine.js';
import {
  deptColumn,
  findOrderByOrderId,
  getDepartmentStatuses,
  getLineItems,
  getLatestPdf,
} from './orderQueries.js';
import { emitCancelJob, emitPrintJobToMachine, emitToFrontend } from '../socket/socketBridge.js';

function apiPdfPath(orderId, department, templateType) {
  const q = templateType && templateType !== 'standard' ? `?template=${encodeURIComponent(templateType)}` : '';
  return `/api/orders/${encodeURIComponent(orderId)}/departments/${encodeURIComponent(department)}/download-pdf${q}`;
}

async function updateDeptStatus(orderId, department, status) {
  const col = deptColumn(department);
  await query(`UPDATE order_department_status SET ${col} = :status WHERE order_id = :orderId`, {
    orderId,
    status,
  });
  emitToFrontend('order_status_update', { order_id: orderId, department, status });
}

export async function dispatchDepartmentPrint(orderId, department, templateType = 'standard', options = {}) {
  const { auto = false } = options;
  const order = await findOrderByOrderId(orderId);
  if (!order) {
    const err = new Error('Order not found');
    err.statusCode = 404;
    throw err;
  }
  if (order.is_ignored) {
    const err = new Error('Order is ignored');
    err.statusCode = 400;
    throw err;
  }
  if (order.is_cancelled) {
    const err = new Error('Order is cancelled');
    err.statusCode = 400;
    throw err;
  }

  const ods = await getDepartmentStatuses(orderId);
  const col = deptColumn(department);
  const current = ods[col];
  if (current === 'NA') {
    const err = new Error('Department not applicable');
    err.statusCode = 400;
    throw err;
  }

  const printerRows = await query(
    `SELECT printer_id, printer_name, machine_id, status, is_active, assigned_department
     FROM printers
     WHERE assigned_department = :dept AND is_active = TRUE AND status = 'online'
     LIMIT 1`,
    { dept: department },
  );
  const printer = printerRows[0];
  if (!printer) {
    await updateDeptStatus(orderId, department, 'FAILED');
    await logTimeline(
      orderId,
      'PRINTER_VALIDATION_FAILED',
      `No online active printer for ${department}`,
      department,
      'FAILED',
    );
    emitToFrontend('order_status_update', { order_id: orderId, department, status: 'FAILED' });
    const err = new Error('Printer validation failed: no online printer assigned');
    err.statusCode = 400;
    err.data = { order_id: orderId, department, status: 'FAILED' };
    throw err;
  }

  const lineItems = await getLineItems(orderId);
  let pdfPath = await getLatestPdf(orderId, department, templateType);
  if (!pdfPath) {
    await generateDepartmentPdf(order, lineItems, department, templateType);
    pdfPath = await getLatestPdf(orderId, department, templateType);
  }
  if (!pdfPath) {
    await updateDeptStatus(orderId, department, 'FAILED');
    await logTimeline(orderId, 'PRINT_RESULT', 'PDF generation failed', department, 'FAILED');
    const err = new Error('PDF generation failed');
    err.statusCode = 500;
    throw err;
  }

  await logTimeline(orderId, 'PDF_GENERATED', `PDF generated for ${department} (${templateType})`, department, null);

  const jobId = uuidv4();
  await query(
    `INSERT INTO print_jobs (job_id, order_id, department, printer_id, template_type, status)
     VALUES (:jobId, :orderId, :department, :printerId, :templateType, 'QUEUED')`,
    {
      jobId,
      orderId,
      department,
      printerId: printer.printer_id,
      templateType,
    },
  );

  await updateDeptStatus(orderId, department, 'IN-PROGRESS');
  await query(`UPDATE print_jobs SET status = 'IN-PROGRESS' WHERE job_id = :jobId`, { jobId });

  const eventType = auto ? 'PRINT_TRIGGERED' : 'MANUAL_PRINT_TRIGGERED';
  await logTimeline(
    orderId,
    eventType,
    `Print job dispatched to ${printer.printer_name}`,
    department,
    'IN-PROGRESS',
  );

  const payload = {
    job_id: jobId,
    order_id: orderId,
    department,
    printer_name: printer.printer_name,
    pdf_url: apiPdfPath(orderId, department, templateType),
    template_type: templateType.replace('reprint-cancellation', 'reprint-cancellation'),
  };

  const { delivered, roomSize } = emitPrintJobToMachine(printer.machine_id, payload);
  if (!delivered || roomSize === 0) {
    await query(
      `UPDATE print_jobs SET status = 'FAILED', error_message = :msg WHERE job_id = :jobId`,
      { jobId, msg: 'Electron not connected for this machine' },
    );
    await updateDeptStatus(orderId, department, 'FAILED');
    await logTimeline(
      orderId,
      'PRINT_RESULT',
      'Print failed: Electron offline',
      department,
      'FAILED',
    );
    const err = new Error('Electron not connected; print job failed');
    err.statusCode = 503;
    err.data = { order_id: orderId, department, status: 'FAILED' };
    throw err;
  }

  return {
    job_id: jobId,
    order_id: orderId,
    department,
    printer: printer.printer_name,
    status: 'IN-PROGRESS',
  };
}

export async function runAutoPrintPipeline(orderId) {
  const ods = await getDepartmentStatuses(orderId);
  if (!ods) return;
  const order = await findOrderByOrderId(orderId);
  if (!order || order.is_ignored || order.is_cancelled) return;

  for (const dept of DEPTS) {
    const col = deptColumn(dept);
    if (ods[col] === 'PENDING') {
      try {
        await dispatchDepartmentPrint(orderId, dept, 'standard', { auto: true });
      } catch (e) {
        console.error(`Auto print failed for ${dept}`, e);
      }
    }
  }
}

export async function handlePrintStatusUpdate({ job_id, status, message, timestamp }) {
  if (!job_id) return;
  const rows = await query(
    `SELECT pj.*, p.machine_id FROM print_jobs pj LEFT JOIN printers p ON pj.printer_id = p.printer_id WHERE pj.job_id = :jobId LIMIT 1`,
    { jobId: job_id },
  );
  const job = rows[0];
  if (!job) return;

  const upper = String(status || '').toUpperCase();
  if (upper === 'CANCELLED') {
    await query(`UPDATE print_jobs SET status = 'CANCELLED', error_message = :msg WHERE job_id = :jobId`, {
      jobId: job_id,
      msg: message || 'Cancelled',
    });
    await logTimeline(job.order_id, 'PRINT_CANCELLED', message || 'Print cancelled', job.department, 'CANCELLED');
    return;
  }

  if (upper === 'SUCCESS') {
    await query(`UPDATE print_jobs SET status = 'SUCCESS' WHERE job_id = :jobId`, { jobId: job_id });
    await updateDeptStatus(job.order_id, job.department, 'SUCCESS');
    await logTimeline(
      job.order_id,
      'PRINT_RESULT',
      message || 'Print completed successfully',
      job.department,
      'SUCCESS',
    );
    return;
  }

  if (upper === 'FAILED') {
    await query(
      `UPDATE print_jobs SET status = 'FAILED', error_message = :msg WHERE job_id = :jobId`,
      { jobId: job_id, msg: message || 'Failed' },
    );
    await updateDeptStatus(job.order_id, job.department, 'FAILED');
    await logTimeline(job.order_id, 'PRINT_RESULT', message || 'Print failed', job.department, 'FAILED');
  }
}

export async function cancelJobsForOrder(orderId) {
  const jobs = await query(
    `SELECT pj.job_id, pj.department, p.machine_id
     FROM print_jobs pj
     LEFT JOIN printers p ON pj.printer_id = p.printer_id
     WHERE pj.order_id = :orderId AND pj.status IN ('QUEUED','IN-PROGRESS')`,
    { orderId },
  );
  for (const j of jobs) {
    if (j.machine_id) {
      emitCancelJob(j.machine_id, { job_id: j.job_id });
    }
    await logTimeline(
      orderId,
      'PRINT_CANCELLED',
      `Print job ${j.job_id} cancelled (order cancelled)`,
      j.department,
      'CANCELLED',
    );
  }
  await query(
    `UPDATE print_jobs SET status = 'CANCELLED', error_message = 'Order cancelled' WHERE order_id = :orderId AND status IN ('QUEUED','IN-PROGRESS')`,
    { orderId },
  );

  const ods = await getDepartmentStatuses(orderId);
  if (ods) {
    for (const dept of DEPTS) {
      const col = deptColumn(dept);
      if (ods[col] === 'IN-PROGRESS') {
        await updateDeptStatus(orderId, dept, 'FAILED');
      }
    }
  }
}
