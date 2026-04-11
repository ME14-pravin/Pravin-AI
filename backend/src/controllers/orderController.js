const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');
const { logEvent } = require('../services/timelineService');
const { runPrintFlow } = require('../services/printService');

function toIso(v) {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(v);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function mapListRow(o) {
  return {
    id: o.id,
    order_id: o.order_id,
    order_number: o.order_number,
    customer_name: o.customer_name,
    order_created_at: toIso(o.order_created_at),
    delivery_date: o.delivery_date
      ? o.delivery_date instanceof Date
        ? o.delivery_date.toISOString().slice(0, 10)
        : String(o.delivery_date).slice(0, 10)
      : null,
    delivery_time: o.delivery_time,
    specific_delivery_time: o.specific_delivery_time,
    delivery_slot: o.delivery_time || o.specific_delivery_time || null,
    reserved: Boolean(o.reserved),
    is_ignored: Boolean(o.is_ignored),
    dm_status: o.dm_status,
    confectionery_status: o.confectionery_status,
    design_status: o.design_status,
  };
}

function buildFilters(query) {
  const conditions = [];
  const params = {};

  if (query.order_no) {
    conditions.push('(o.order_number LIKE :orderNo OR o.order_id LIKE :orderNo)');
    params.orderNo = `%${query.order_no}%`;
  }
  if (query.order_date) {
    conditions.push('DATE(o.order_created_at) = :orderDate');
    params.orderDate = query.order_date;
  }
  if (query.delivery_date) {
    conditions.push('o.delivery_date = :deliveryDate');
    params.deliveryDate = query.delivery_date;
  }
  if (query.delivery_slot) {
    conditions.push(
      '(o.delivery_time LIKE :slot OR o.specific_delivery_time LIKE :slot OR CONCAT(IFNULL(o.delivery_time,"")," ",IFNULL(o.specific_delivery_time,"")) LIKE :slot)'
    );
    params.slot = `%${query.delivery_slot}%`;
  }

  return { conditions, params };
}

async function listOrders(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const offset = (page - 1) * limit;

    const { conditions, params } = buildFilters(req.query);
    const whereSql = conditions.length ? `AND ${conditions.join(' AND ')}` : '';

    const sql = `
      SELECT o.*, ods.dm_status, ods.confectionery_status, ods.design_status
      FROM orders o
      JOIN order_department_status ods ON o.order_id = ods.order_id
      WHERE o.is_cancelled = FALSE
      ${whereSql}
      ORDER BY o.order_created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const countSql = `
      SELECT COUNT(*) AS total
      FROM orders o
      JOIN order_department_status ods ON o.order_id = ods.order_id
      WHERE o.is_cancelled = FALSE
      ${whereSql}
    `;

    const [rows] = await pool.execute(sql, params);
    const [countRows] = await pool.execute(countSql, params);
    const total = countRows[0].total;

    res.json({
      success: true,
      data: {
        orders: rows.map(mapListRow),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
    });
  } catch (e) {
    next(e);
  }
}

async function listActionRequired(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const offset = (page - 1) * limit;

    const { conditions, params } = buildFilters(req.query);
    const extra = [
      `o.is_ignored = FALSE`,
      `(
        ods.dm_status IN ('PENDING','FAILED','IN-PROGRESS')
        OR ods.confectionery_status IN ('PENDING','FAILED','IN-PROGRESS')
        OR ods.design_status IN ('PENDING','FAILED','IN-PROGRESS')
      )`,
    ];
    const whereSql = [...conditions, ...extra].length
      ? `AND ${[...conditions, ...extra].join(' AND ')}`
      : '';

    const sql = `
      SELECT o.*, ods.dm_status, ods.confectionery_status, ods.design_status
      FROM orders o
      JOIN order_department_status ods ON o.order_id = ods.order_id
      WHERE o.is_cancelled = FALSE
      ${whereSql}
      ORDER BY o.order_created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const countSql = `
      SELECT COUNT(*) AS total
      FROM orders o
      JOIN order_department_status ods ON o.order_id = ods.order_id
      WHERE o.is_cancelled = FALSE
      ${whereSql}
    `;

    const [rows] = await pool.execute(sql, params);
    const [countRows] = await pool.execute(countSql, params);
    const total = countRows[0].total;

    res.json({
      success: true,
      data: {
        orders: rows.map(mapListRow),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
    });
  } catch (e) {
    next(e);
  }
}

async function getOrderDetail(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const [oRows] = await pool.execute(
      `SELECT o.*, ods.dm_status, ods.confectionery_status, ods.design_status
       FROM orders o
       JOIN order_department_status ods ON o.order_id = ods.order_id
       WHERE o.order_id = :orderId LIMIT 1`,
      { orderId }
    );
    if (!oRows.length) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    const o = oRows[0];

    const [lines] = await pool.execute(
      'SELECT title, variant_title, quantity, price, image_url FROM order_line_items WHERE order_id = :orderId',
      { orderId }
    );

    let shipping = o.shipping_address;
    if (typeof shipping === 'string') {
      try {
        shipping = JSON.parse(shipping);
      } catch {
        shipping = {};
      }
    }

    const [pdfs] = await pool.execute(
      `SELECT department, template_type, pdf_path FROM order_pdfs WHERE order_id = :orderId`,
      { orderId }
    );
    const pdfOut = {
      dm_pdf_path: null,
      confectionery_pdf_path: null,
      design_pdf_path: null,
    };
    for (const p of pdfs) {
      if (p.template_type !== 'standard') continue;
      const rel = `/pdfs/${path.basename(p.pdf_path)}`;
      if (p.department === 'dm') pdfOut.dm_pdf_path = rel;
      if (p.department === 'confectionery') pdfOut.confectionery_pdf_path = rel;
      if (p.department === 'design') pdfOut.design_pdf_path = rel;
    }

    const [tl] = await pool.execute(
      `SELECT id, event_type, department, status, message, timestamp
       FROM order_timeline WHERE order_id = :orderId ORDER BY timestamp ASC`,
      { orderId }
    );

    const order = {
      id: o.id,
      order_id: o.order_id,
      order_number: o.order_number,
      customer_name: o.customer_name,
      email: o.customer_email,
      phone: o.customer_phone,
      order_created_at: toIso(o.order_created_at),
      delivery_date: o.delivery_date
        ? o.delivery_date instanceof Date
          ? o.delivery_date.toISOString().slice(0, 10)
          : String(o.delivery_date).slice(0, 10)
        : null,
      delivery_time: o.delivery_time,
      specific_delivery_time: o.specific_delivery_time,
      delivery_day: o.delivery_day,
      delivery_link: o.delivery_link,
      delivery_related: o.delivery_related || '',
      product_related: o.product_related || '',
      delivery_instructions: o.delivery_instructions || '',
      shipping_address: shipping,
      reserved: Boolean(o.reserved),
      is_ignored: Boolean(o.is_ignored),
      shipping_method: o.shipping_method || '',
      dm_status: o.dm_status,
      confectionery_status: o.confectionery_status,
      design_status: o.design_status,
      line_items: lines.map((li) => ({
        title: li.title,
        variant_title: li.variant_title,
        quantity: li.quantity,
        price: li.price != null ? String(li.price) : '0.00',
        image_url: li.image_url,
      })),
      notes: o.notes && String(o.notes).trim() ? o.notes : 'No notes from customer',
    };

    res.json({
      success: true,
      data: {
        order,
        pdfs: pdfOut,
        timeline: tl.map((t) => ({
          id: t.id,
          event_type: t.event_type,
          status: t.status,
          message: t.message,
          department: t.department,
          timestamp: toIso(t.timestamp),
        })),
      },
    });
  } catch (e) {
    next(e);
  }
}

async function patchIgnore(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const ignored = !!req.body.ignored;

    const [r] = await pool.execute('SELECT order_id FROM orders WHERE order_id = :orderId', { orderId });
    if (!r.length) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    await pool.execute('UPDATE orders SET is_ignored = :ig WHERE order_id = :orderId', {
      ig: ignored,
      orderId,
    });

    await logEvent(
      orderId,
      ignored ? 'ORDER_IGNORED' : 'ORDER_UNIGNORED',
      null,
      null,
      ignored ? 'Order marked as ignored' : 'Order un-ignored'
    );

    res.json({
      success: true,
      message: ignored ? 'Order marked as ignored' : 'Ignore removed',
      data: { order_id: orderId, is_ignored: ignored },
    });
  } catch (e) {
    next(e);
  }
}

async function getTimeline(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const [tl] = await pool.execute(
      `SELECT id, event_type, department, status, message, timestamp
       FROM order_timeline WHERE order_id = :orderId ORDER BY timestamp ASC`,
      { orderId }
    );
    res.json({
      success: true,
      data: tl.map((t) => ({
        id: t.id,
        event_type: t.event_type,
        status: t.status,
        message: t.message,
        department: t.department,
        timestamp: toIso(t.timestamp),
      })),
    });
  } catch (e) {
    next(e);
  }
}

async function downloadPdf(req, res, next) {
  try {
    const { order_id: orderId, department } = req.params;
    const templateType = req.query.template || 'standard';

    const [rows] = await pool.execute(
      `SELECT pdf_path FROM order_pdfs WHERE order_id = :orderId AND department = :dept AND template_type = :tt LIMIT 1`,
      { orderId, dept: department, tt: templateType }
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'PDF not generated yet' });
    }
    const fp = rows[0].pdf_path;
    if (!fs.existsSync(fp)) {
      return res.status(404).json({ success: false, message: 'PDF not found on disk' });
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(fp)}"`);
    fs.createReadStream(fp).pipe(res);
  } catch (e) {
    next(e);
  }
}

async function triggerPrint(req, res, next) {
  try {
    const { order_id: orderId, department } = req.params;
    const type = (req.body && req.body.type) || 'standard';
    const result = await runPrintFlow(req.app, {
      orderId,
      department,
      templateType: type,
      manual: true,
    });
    res.json({
      success: true,
      message: 'Print job dispatched',
      data: result,
    });
  } catch (e) {
    if (e.status === 200 && e.payload) {
      return res.status(200).json({
        success: false,
        message: e.message,
        data: e.payload,
      });
    }
    next(e);
  }
}

async function retryPrint(req, res, next) {
  req.body = { ...(req.body || {}), type: (req.body && req.body.type) || 'reprint' };
  return triggerPrint(req, res, next);
}

module.exports = {
  listOrders,
  listActionRequired,
  getOrderDetail,
  patchIgnore,
  getTimeline,
  downloadPdf,
  triggerPrint,
  retryPrint,
};
