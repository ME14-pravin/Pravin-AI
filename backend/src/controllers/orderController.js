const Order = require('../models/Order');
const OrderTimeline = require('../models/OrderTimeline');
const OrderPdf = require('../models/OrderPdf');
const timelineService = require('../services/timelineService');
const printService = require('../services/printService');
const path = require('path');
const fs = require('fs');
const config = require('../config/env');

async function getActionRequiredOrders(req, res) {
  try {
    const { page = 1, limit = 20, order_no, order_date, delivery_date, delivery_slot } = req.query;
    
    const result = await Order.getOrdersWithStatus({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      filters: { order_no, order_date, delivery_date, delivery_slot },
      actionRequired: true
    });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Get action required orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
}

async function getAllOrders(req, res) {
  try {
    const { page = 1, limit = 20, order_no, order_date, delivery_date, delivery_slot } = req.query;
    
    const result = await Order.getOrdersWithStatus({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      filters: { order_no, order_date, delivery_date, delivery_slot },
      actionRequired: false
    });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
}

async function getOrderDetail(req, res) {
  try {
    const { order_id } = req.params;
    
    const order = await Order.getOrderDetail(order_id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const timeline = await OrderTimeline.findByOrderId(order_id);

    res.json({
      success: true,
      data: {
        order,
        pdfs: order.pdfs,
        timeline
      }
    });
  } catch (error) {
    console.error('Get order detail error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order details',
      error: error.message
    });
  }
}

async function toggleIgnoreOrder(req, res) {
  try {
    const { order_id } = req.params;
    const { ignored } = req.body;

    if (typeof ignored !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Invalid request: ignored must be a boolean'
      });
    }

    const order = await Order.findByOrderId(order_id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    await Order.updateIgnoreStatus(order_id, ignored);

    if (ignored) {
      await timelineService.logOrderIgnored(order_id);
    } else {
      await timelineService.logOrderUnignored(order_id);
    }

    printService.notifyFrontend('order_status_update', {
      order_id,
      is_ignored: ignored
    });

    res.json({
      success: true,
      message: ignored ? 'Order marked as ignored' : 'Order ignore status removed',
      data: {
        order_id,
        is_ignored: ignored
      }
    });
  } catch (error) {
    console.error('Toggle ignore error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update ignore status',
      error: error.message
    });
  }
}

async function getOrderTimeline(req, res) {
  try {
    const { order_id } = req.params;
    
    const order = await Order.findByOrderId(order_id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const timeline = await OrderTimeline.findByOrderId(order_id);

    res.json({
      success: true,
      data: timeline
    });
  } catch (error) {
    console.error('Get timeline error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch timeline',
      error: error.message
    });
  }
}

async function triggerDepartmentPrint(req, res) {
  try {
    const { order_id, department } = req.params;
    const { type = 'standard' } = req.body;

    const validDepartments = ['dm', 'confectionery', 'design'];
    if (!validDepartments.includes(department)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid department'
      });
    }

    const validTypes = ['standard', 'reprint', 'reprint-cancellation'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid template type'
      });
    }

    const result = await printService.triggerPrint(order_id, department, type, true);

    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    console.error('Trigger print error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to trigger print'
    });
  }
}

async function retryDepartmentPrint(req, res) {
  try {
    const { order_id, department } = req.params;

    const validDepartments = ['dm', 'confectionery', 'design'];
    if (!validDepartments.includes(department)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid department'
      });
    }

    const result = await printService.triggerPrint(order_id, department, 'reprint', true);

    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    console.error('Retry print error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to retry print'
    });
  }
}

async function downloadDepartmentPdf(req, res) {
  try {
    const { order_id, department } = req.params;

    const validDepartments = ['dm', 'confectionery', 'design'];
    if (!validDepartments.includes(department)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid department'
      });
    }

    const pdf = await OrderPdf.findLatestByOrderAndDepartment(order_id, department);
    if (!pdf) {
      return res.status(404).json({
        success: false,
        message: 'PDF not generated yet'
      });
    }

    const pdfPath = path.resolve(config.pdf.storagePath, path.basename(pdf.pdf_path));
    
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({
        success: false,
        message: 'PDF file not found'
      });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(pdfPath)}"`);
    
    const fileStream = fs.createReadStream(pdfPath);
    fileStream.pipe(res);
  } catch (error) {
    console.error('Download PDF error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download PDF',
      error: error.message
    });
  }
}

module.exports = {
  getActionRequiredOrders,
  getAllOrders,
  getOrderDetail,
  toggleIgnoreOrder,
  getOrderTimeline,
  triggerDepartmentPrint,
  retryDepartmentPrint,
  downloadDepartmentPdf
};
