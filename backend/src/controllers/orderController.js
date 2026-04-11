import fs from 'fs';
import path from 'path';
import { query } from '../config/db.js';
import {
  buildFilters,
  findOrderByOrderId,
  getLineItems,
  getLatestPdf,
  getDepartmentStatuses,
} from '../services/orderQueries.js';
import { logTimeline, getTimeline } from '../services/timelineService.js';
import { dispatchDepartmentPrint } from '../services/printService.js';

function mapListRow(o, ods) {
  return {
    id: o.id,
    order_id: o.order_id,
    order_number: o.order_number,
    customer_name: o.customer_name,
    order_created_at: new Date(o.order_created_at).toISOString(),
    delivery_date: o.delivery_date ? String(o.delivery_date).slice(0, 10) : null,
    delivery_time: o.delivery_time,
    specific_delivery_time: o.specific_delivery_time,
    delivery_slot: o.delivery_time || o.specific_delivery_time || null,
    reserved: !!o.reserved,
    is_ignored: !!o.is_ignored,
    dm_status: ods.dm_status,
    confectionery_status: ods.confectionery_status,
    design_status: ods.design_status,
  };
}

async function listOrdersBase(whereExtra, queryParams) {
  const page = Math.max(1, Number(queryParams.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(queryParams.limit) || 20));
  const offset = (page - 1) * limit;

  const whereParts = ['1=1'];
  const params = {};
  await buildFilters(whereParts, params, queryParams);

  if (whereExtra) {
    whereParts.push(whereExtra.sql);
    Object.assign(params, whereExtra.params);
  }

  const whereSql = whereParts.join(' AND ');

  const countRows = await query(
    `SELECT COUNT(*) AS total FROM orders o
     JOIN order_department_status ods ON o.order_id = ods.order_id
     WHERE ${whereSql}`,
    params,
  );

  params.limit = limit;
  params.offset = offset;
  const total = Number(countRows[0]?.total || 0);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const rows = await query(
    `SELECT o.*, ods.dm_status, ods.confectionery_status, ods.design_status
     FROM orders o
     JOIN order_department_status ods ON o.order_id = ods.order_id
     WHERE ${whereSql}
     ORDER BY o.order_created_at DESC
     LIMIT :limit OFFSET :offset`,
    params,
  );

  const orders = rows.map((r) =>
    mapListRow(r, {
      dm_status: r.dm_status,
      confectionery_status: r.confectionery_status,
      design_status: r.design_status,
    }),
  );

  return {
    success: true,
    data: {
      orders,
      pagination: { page, limit, total, totalPages },
    },
  };
}

export async function actionRequired(req, res, next) {
  try {
    const extra = {
      sql: `o.is_cancelled = FALSE AND NOT (
        (ods.dm_status IN ('SUCCESS','NA')) AND
        (ods.confectionery_status IN ('SUCCESS','NA')) AND
        (ods.design_status IN ('SUCCESS','NA'))
      )`,
      params: {},
    };
    const body = await listOrdersBase(extra, req.query);
    res.json(body);
  } catch (e) {
    next(e);
  }
}

export async function allOrders(req, res, next) {
  try {
    const body = await listOrdersBase(null, req.query);
    res.json(body);
  } catch (e) {
    next(e);
  }
}

export async function getOrderDetail(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const order = await findOrderByOrderId(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    const ods = await getDepartmentStatuses(orderId);
    const lineItems = await getLineItems(orderId);

    let shipping_address;
    try {
      shipping_address =
        typeof order.shipping_address === 'string' ? JSON.parse(order.shipping_address) : order.shipping_address;
    } catch {
      shipping_address = {};
    }

    const pdfRows = await query(
      `SELECT department, template_type, pdf_path FROM order_pdfs WHERE order_id = :orderId`,
      { orderId },
    );
    const pdfs = { dm_pdf_path: null, confectionery_pdf_path: null, design_pdf_path: null };
    for (const p of pdfRows) {
      if (p.template_type !== 'standard') continue;
      if (p.department === 'dm') pdfs.dm_pdf_path = p.pdf_path;
      if (p.department === 'confectionery') pdfs.confectionery_pdf_path = p.pdf_path;
      if (p.department === 'design') pdfs.design_pdf_path = p.pdf_path;
    }

    const timelineRaw = await getTimeline(orderId);
    const timeline = timelineRaw.map((t) => ({
      id: t.id,
      event_type: t.event_type,
      status: t.status,
      message: t.message,
      department: t.department,
      timestamp: new Date(t.timestamp).toISOString(),
    }));

    res.json({
      success: true,
      data: {
        order: {
          id: order.id,
          order_id: order.order_id,
          order_number: order.order_number,
          customer_name: order.customer_name,
          email: order.customer_email,
          phone: order.customer_phone,
          order_created_at: new Date(order.order_created_at).toISOString(),
          delivery_date: order.delivery_date ? String(order.delivery_date).slice(0, 10) : null,
          delivery_time: order.delivery_time,
          specific_delivery_time: order.specific_delivery_time,
          delivery_day: order.delivery_day,
          delivery_link: order.delivery_link,
          delivery_related: order.delivery_related || '',
          product_related: order.product_related || '',
          delivery_instructions: order.delivery_instructions || '',
          shipping_address,
          reserved: !!order.reserved,
          is_ignored: !!order.is_ignored,
          shipping_method: order.shipping_method || '',
          dm_status: ods.dm_status,
          confectionery_status: ods.confectionery_status,
          design_status: ods.design_status,
          line_items: lineItems.map((li) => ({
            title: li.title,
            variant_title: li.variant_title,
            quantity: li.quantity,
            price: String(li.price),
            image_url: li.image_url,
          })),
          notes: order.notes || 'No notes from customer',
        },
        pdfs,
        timeline,
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function patchIgnore(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const ignored = !!req.body?.ignored;
    const order = await findOrderByOrderId(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    await query(`UPDATE orders SET is_ignored = :ignored WHERE order_id = :orderId`, {
      orderId,
      ignored: ignored ? 1 : 0,
    });
    await logTimeline(
      orderId,
      ignored ? 'ORDER_IGNORED' : 'ORDER_UNIGNORED',
      ignored ? 'Order marked as ignored' : 'Order un-ignored',
      null,
      null,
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

export async function getTimelineApi(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const order = await findOrderByOrderId(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    const timelineRaw = await getTimeline(orderId);
    const data = timelineRaw.map((t) => ({
      id: t.id,
      event_type: t.event_type,
      status: t.status,
      message: t.message,
      department: t.department,
      timestamp: new Date(t.timestamp).toISOString(),
    }));
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

const ALLOWED_TYPES = new Set(['standard', 'reprint', 'reprint-cancellation']);

export async function postPrint(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const department = req.params.department;
    let templateType = req.body?.type || 'standard';
    if (!ALLOWED_TYPES.has(templateType)) {
      templateType = 'standard';
    }
    const result = await dispatchDepartmentPrint(orderId, department, templateType, { auto: false });
    res.json({
      success: true,
      message: 'Print job dispatched',
      data: {
        job_id: result.job_id,
        order_id: result.order_id,
        department: result.department,
        printer: result.printer,
        status: result.status,
      },
    });
  } catch (e) {
    if ((e.statusCode === 400 || e.statusCode === 503) && e.data) {
      return res.status(200).json({
        success: false,
        message: e.message,
        data: e.data,
      });
    }
    next(e);
  }
}

export async function postRetry(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const department = req.params.department;
    const result = await dispatchDepartmentPrint(orderId, department, 'reprint', { auto: false });
    res.json({
      success: true,
      message: 'Print job dispatched',
      data: {
        job_id: result.job_id,
        order_id: result.order_id,
        department: result.department,
        printer: result.printer,
        status: result.status,
      },
    });
  } catch (e) {
    if ((e.statusCode === 400 || e.statusCode === 503) && e.data) {
      return res.status(200).json({
        success: false,
        message: e.message,
        data: e.data,
      });
    }
    next(e);
  }
}

export async function downloadPdf(req, res, next) {
  try {
    const orderId = req.params.order_id;
    const department = req.params.department;
    let templateType = req.query.template || 'standard';
    if (!ALLOWED_TYPES.has(templateType)) templateType = 'standard';

    const pdfPath = await getLatestPdf(orderId, department, templateType);
    if (!pdfPath || !fs.existsSync(pdfPath)) {
      return res.status(404).json({ success: false, message: 'PDF not found' });
    }
    const filename = path.basename(pdfPath);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    fs.createReadStream(pdfPath).pipe(res);
  } catch (e) {
    next(e);
  }
}
