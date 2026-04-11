const { pool } = require('../config/db');
const { processNewOrder, shopifyOrderId } = require('../services/orderWebhookService');
const { logEvent } = require('../services/timelineService');

async function orderCreate(req, res, next) {
  try {
    const payload = req.body;
    if (!payload || !payload.id) {
      return res.status(422).json({ success: false, message: 'Invalid payload: missing order id' });
    }

    const result = await processNewOrder(req.app, payload);
    if (result.duplicate) {
      return res.status(200).json({
        success: true,
        message: 'Order already exists',
        data: { order_id: payload.id, order_number: payload.name || String(payload.order_number) },
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Order received and processing started',
      data: {
        order_id: payload.id,
        order_number: payload.name || String(payload.order_number),
      },
    });
  } catch (e) {
    return next(e);
  }
}

async function orderCancelled(req, res, next) {
  try {
    const payload = req.body;
    if (!payload || !payload.id) {
      return res.status(422).json({ success: false, message: 'Invalid payload' });
    }

    const orderId = shopifyOrderId(payload);

    const [rows] = await pool.execute('SELECT order_id FROM orders WHERE order_id = :orderId LIMIT 1', {
      orderId,
    });
    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: 'Order cancellation processed',
        data: { order_id: payload.id, cancelled_jobs: 0 },
      });
    }

    await pool.execute('UPDATE orders SET is_cancelled = TRUE WHERE order_id = :orderId', { orderId });

    const [activeJobs] = await pool.execute(
      `SELECT job_id FROM print_jobs WHERE order_id = :orderId AND status IN ('QUEUED', 'IN-PROGRESS')`,
      { orderId }
    );

    const [jobResult] = await pool.execute(
      `UPDATE print_jobs SET status = 'CANCELLED' WHERE order_id = :orderId AND status IN ('QUEUED', 'IN-PROGRESS')`,
      { orderId }
    );

    await logEvent(orderId, 'ORDER_CANCELLED', null, null, 'Order cancelled via Shopify webhook');

    const io = req.app.get('ioFrontend');
    if (io) {
      io.emit('order_cancelled', { order_id: orderId });
    }

    const ioEl = req.app.get('ioElectron');
    if (ioEl) {
      for (const j of activeJobs) {
        ioEl.emit('cancel_job', { job_id: j.job_id });
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Order cancellation processed',
      data: {
        order_id: payload.id,
        cancelled_jobs: jobResult.affectedRows || 0,
      },
    });
  } catch (e) {
    return next(e);
  }
}

module.exports = { orderCreate, orderCancelled };
