const { v4: uuidv4 } = require('uuid');
const Order = require('../models/Order');
const OrderDepartmentStatus = require('../models/OrderDepartmentStatus');
const OrderPdf = require('../models/OrderPdf');
const Printer = require('../models/Printer');
const PrintJob = require('../models/PrintJob');
const { generatePdf } = require('./pdfGenerator');
const timelineService = require('./timelineService');
const { getIO } = require('../config/socket');

async function validatePrinter(department) {
  const printer = await Printer.findByDepartment(department);
  
  if (!printer) {
    return { valid: false, reason: 'no printer assigned to department' };
  }
  
  if (!printer.is_active) {
    return { valid: false, reason: 'printer is not active' };
  }
  
  if (printer.status !== 'online') {
    return { valid: false, reason: 'printer is offline' };
  }
  
  return { valid: true, printer };
}

async function triggerPrint(orderId, department, templateType = 'standard', isManual = false) {
  const order = await Order.getOrderDetail(orderId);
  if (!order) {
    throw new Error('Order not found');
  }

  if (order.is_ignored) {
    throw new Error('Order is ignored, cannot print');
  }

  const status = await OrderDepartmentStatus.getStatus(orderId, department);
  if (status === 'NA') {
    throw new Error('Department is not applicable for this order');
  }

  const validation = await validatePrinter(department);
  if (!validation.valid) {
    await OrderDepartmentStatus.updateStatus(orderId, department, 'FAILED');
    await timelineService.logPrinterValidationFailed(orderId, department, validation.reason);
    
    notifyFrontend('order_status_update', {
      order_id: orderId,
      department,
      status: 'FAILED'
    });

    return {
      success: false,
      message: `Printer validation failed: ${validation.reason}`,
      status: 'FAILED'
    };
  }

  let pdf = await OrderPdf.findByOrderAndDepartment(orderId, department, templateType);
  if (!pdf) {
    const pdfResult = await generatePdf(order, department, templateType);
    await OrderPdf.create(orderId, department, templateType, pdfResult.relativePath);
    await timelineService.logPdfGenerated(orderId, department);
    pdf = { pdf_path: pdfResult.relativePath };
  }

  const jobId = uuidv4();
  await PrintJob.create({
    job_id: jobId,
    order_id: orderId,
    department,
    printer_id: validation.printer.printer_id,
    template_type: templateType,
    status: 'QUEUED'
  });

  await OrderDepartmentStatus.updateStatus(orderId, department, 'IN-PROGRESS');

  if (isManual) {
    await timelineService.logManualPrintTriggered(orderId, department, validation.printer.printer_name);
  } else {
    await timelineService.logPrintTriggered(orderId, department, validation.printer.printer_name);
  }

  notifyElectron('print_job', {
    job_id: jobId,
    order_id: orderId,
    department,
    printer_name: validation.printer.printer_name,
    pdf_url: `/api/orders/${orderId}/departments/${department}/download-pdf`,
    template_type: templateType
  });

  notifyFrontend('order_status_update', {
    order_id: orderId,
    department,
    status: 'IN-PROGRESS'
  });

  return {
    success: true,
    message: 'Print job dispatched',
    data: {
      job_id: jobId,
      order_id: orderId,
      department,
      printer: validation.printer.printer_name,
      status: 'IN-PROGRESS'
    }
  };
}

async function handlePrintResult(jobId, status, message) {
  const job = await PrintJob.findByJobId(jobId);
  if (!job) {
    console.error(`Print job not found: ${jobId}`);
    return;
  }

  await PrintJob.updateStatus(jobId, status, status === 'FAILED' ? message : null);

  const departmentStatus = status === 'SUCCESS' ? 'SUCCESS' : 'FAILED';
  await OrderDepartmentStatus.updateStatus(job.order_id, job.department, departmentStatus);

  await timelineService.logPrintResult(
    job.order_id,
    job.department,
    departmentStatus,
    message || (status === 'SUCCESS' ? 'Print completed successfully' : 'Print failed')
  );

  notifyFrontend('order_status_update', {
    order_id: job.order_id,
    department: job.department,
    status: departmentStatus
  });
}

async function cancelOrderPrintJobs(orderId) {
  const cancelledCount = await PrintJob.cancelPendingJobs(orderId);
  
  const jobs = await PrintJob.findByOrderId(orderId);
  const cancelledJobs = jobs.filter(j => j.status === 'CANCELLED');
  
  for (const job of cancelledJobs) {
    await timelineService.logPrintCancelled(orderId, job.department);
    
    notifyElectron('cancel_job', { job_id: job.job_id });
  }

  return cancelledCount;
}

function notifyFrontend(event, data) {
  try {
    const io = getIO();
    io.emit(event, data);
  } catch (error) {
    console.error('Failed to notify frontend:', error.message);
  }
}

function notifyElectron(event, data) {
  try {
    const io = getIO();
    io.to('electron').emit(event, data);
  } catch (error) {
    console.error('Failed to notify electron:', error.message);
  }
}

module.exports = {
  validatePrinter,
  triggerPrint,
  handlePrintResult,
  cancelOrderPrintJobs,
  notifyFrontend,
  notifyElectron
};
