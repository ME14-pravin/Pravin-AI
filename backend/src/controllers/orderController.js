import fs from 'fs';
import path from 'path';
import { pool } from '../config/db.js';
import * as timelineService from '../services/timelineService.js';
import * as printService from '../services/printService.js';
import { emitToFrontend } from '../socket/socketRegistry.js';

function toIso(d) {
  if (!d) return null;
  const dt = d instanceof Date ? d : new Date(d);
  return dt.toISOString();
}

function mapOrderRow(o) {
  return {
    id: o.id,
    order_id: o.order_id,
    order_number: o.order_number,
    customer_name: o.customer_name,
    order_created_at: toIso(o.order_created_at),
    delivery_date: o.delivery_date ? String(o.delivery_date).slice(0, 10) : null,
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

function buildFilters(q, params, actionRequired) {
  let sql = `FROM orders o
    JOIN order_department_status ods ON o.order_id = ods.order_id
    WHERE 1=1`;
  if (actionRequired) {
    sql += ` AND o.is_cancelled = FALSE AND (
      ods.dm_status IN ('PENDING','FAILED','IN-PROGRESS')
      OR ods.confectionery_status IN ('PENDING','FAILED','IN-PROGRESS')
      OR ods.design_status IN ('PENDING','FAILED','IN-PROGRESS')
    )`;
  }
  if (q.order_no) {
    sql += ` AND o.order_number LIKE :orderNo`;
    params.orderNo = `%${q.order_no}%`;
  }
  if (q.order_date) {
    sql += ` AND DATE(o.order_created_at) = :orderDate`;
    params.orderDate = q.order_date;
  }
  if (q.delivery_date) {
    sql += ` AND o.delivery_date = :deliveryDate`;
    params.deliveryDate = q.delivery_date;
  }
  if (q.delivery_slot) {
    sql += ` AND (o.delivery_time LIKE :slot OR o.specific_delivery_time LIKE :slot)`;
    params.slot = `%${q.delivery_slot}%`;
  }
  return sql;
}

export async function listOrders(req, res, next) {
  try {
    const actionRequired = req.path.includes('action-required');
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const offset = (page - 1) * limit;
    const params = {};
    const base = buildFilters(req.query, params, actionRequired);

    const countSql = `SELECT COUNT(*) AS c ${base}`;
    const [countRows] = await pool.execute(countSql, params);
    const total = countRows[0]?.c || 0;

    const dataSql = `SELECT o.*, ods.dm_status, ods.confectionery_status, ods.design_status ${base}
      ORDER BY o.order_created_at DESC
      LIMIT ${limit} OFFSET ${offset}`;
    const [rows] = await pool.execute(dataSql, params);

    res.json({
      success: true,
      data: {
        orders: rows.map(mapOrderRow),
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

export async function getOrderDetail(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const [orders] = await pool.execute(`SELECT * FROM orders WHERE order_id = ?`, [orderId]);
    const order = orders[0];
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    const [ods] = await pool.execute(
      `SELECT dm_status, confectionery_status, design_status FROM order_department_status WHERE order_id = ?`,
      [orderId],
    );
    const st = ods[0] || {};
    const [items] = await pool.execute(
      `SELECT title, variant_title, quantity, price, image_url FROM order_line_items WHERE order_id = ?`,
      [orderId],
    );
    let shipping = order.shipping_address;
    if (typeof shipping === 'string') {
      try {
        shipping = JSON.parse(shipping);
      } catch {
        shipping = {};
      }
    }

    const dataOrder = {
      id: order.id,
      order_id: order.order_id,
      order_number: order.order_number,
      customer_name: order.customer_name,
      email: order.customer_email,
      phone: order.customer_phone,
      order_created_at: toIso(order.order_created_at),
      delivery_date: order.delivery_date ? String(order.delivery_date).slice(0, 10) : null,
      delivery_time: order.delivery_time,
      specific_delivery_time: order.specific_delivery_time,
      delivery_day: order.delivery_day,
      delivery_link: order.delivery_link,
      delivery_related: order.delivery_related,
      product_related: order.product_related,
      delivery_instructions: order.delivery_instructions,
      shipping_address: shipping,
      reserved: Boolean(order.reserved),
      is_ignored: Boolean(order.is_ignored),
      shipping_method: order.shipping_method,
      dm_status: st.dm_status,
      confectionery_status: st.confectionery_status,
      design_status: st.design_status,
      line_items: items.map((li) => ({
        title: li.title,
        variant_title: li.variant_title,
        quantity: li.quantity,
        price: String(li.price),
        image_url: li.image_url,
      })),
      notes: order.notes || 'No notes from customer',
    };

    const [pdfs] = await pool.execute(
      `SELECT department, pdf_path FROM order_pdfs WHERE order_id = ? AND template_type = 'standard'`,
      [orderId],
    );
    const pdfMap = { dm_pdf_path: null, confectionery_pdf_path: null, design_pdf_path: null };
    for (const p of pdfs) {
      if (p.department === 'dm') pdfMap.dm_pdf_path = p.pdf_path;
      if (p.department === 'confectionery') pdfMap.confectionery_pdf_path = p.pdf_path;
      if (p.department === 'design') pdfMap.design_pdf_path = p.pdf_path;
    }

    const [timeline] = await pool.execute(
      `SELECT id, event_type, department, status, message, timestamp FROM order_timeline WHERE order_id = ? ORDER BY timestamp ASC`,
      [orderId],
    );

    res.json({
      success: true,
      data: {
        order: dataOrder,
        pdfs: pdfMap,
        timeline: timeline.map((t) => ({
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

export async function toggleIgnore(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const ignored = Boolean(req.body?.ignored);
    const [rows] = await pool.execute(`SELECT order_id FROM orders WHERE order_id = ?`, [orderId]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Order not found' });

    await pool.execute(`UPDATE orders SET is_ignored = ? WHERE order_id = ?`, [ignored ? 1 : 0, orderId]);
    await timelineService.logEvent(
      orderId,
      ignored ? 'ORDER_IGNORED' : 'ORDER_UNIGNORED',
      null,
      null,
      ignored ? 'Order marked ignored' : 'Order un-ignored',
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

export async function getTimeline(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const [timeline] = await pool.execute(
      `SELECT id, event_type, department, status, message, timestamp FROM order_timeline WHERE order_id = ? ORDER BY timestamp ASC`,
      [orderId],
    );
    res.json({
      success: true,
      data: timeline.map((t) => ({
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

export async function departmentPrint(req, res, next) {
  try {
    const { order_id, department } = req.params;
    const type = req.body?.type || 'standard';
    const result = await printService.dispatchDepartmentPrint({
      orderId: order_id,
      department,
      templateType: type,
      manual: true,
    });
    if (result.success === false) {
      return res.status(200).json({
        success: false,
        message: result.message,
        data: result.data,
      });
    }
    return res.json({
      success: true,
      message: 'Print job dispatched',
      data: result.data,
    });
  } catch (e) {
    next(e);
  }
}

export async function departmentRetry(req, res, next) {
  req.body = { ...(req.body || {}), type: 'reprint' };
  return departmentPrint(req, res, next);
}

export async function downloadPdf(req, res, next) {
  try {
    const { order_id, department } = req.params;
    const [rows] = await pool.execute(
      `SELECT pdf_path FROM order_pdfs WHERE order_id = ? AND department = ? ORDER BY generated_at DESC LIMIT 1`,
      [order_id, department],
    );
    const pdfPath = rows[0]?.pdf_path;
    if (!pdfPath || !fs.existsSync(pdfPath)) {
      return res.status(404).json({ success: false, message: 'PDF not found' });
    }
    res.download(path.resolve(pdfPath), path.basename(pdfPath));
  } catch (e) {
    next(e);
  }
}
