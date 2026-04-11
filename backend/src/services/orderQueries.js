import { query } from '../config/db.js';

export function deptColumn(dept) {
  const map = { dm: 'dm_status', confectionery: 'confectionery_status', design: 'design_status' };
  return map[dept];
}

export async function findOrderByOrderId(orderId) {
  const rows = await query(`SELECT * FROM orders WHERE order_id = :orderId LIMIT 1`, { orderId });
  return rows[0] || null;
}

export async function getDepartmentStatuses(orderId) {
  const rows = await query(`SELECT * FROM order_department_status WHERE order_id = :orderId`, { orderId });
  return rows[0] || null;
}

export async function getLineItems(orderId) {
  return query(
    `SELECT title, variant_title, quantity, price, image_url, properties
     FROM order_line_items WHERE order_id = :orderId ORDER BY id ASC`,
    { orderId },
  );
}

export async function getLatestPdf(orderId, department, templateType) {
  const rows = await query(
    `SELECT pdf_path FROM order_pdfs WHERE order_id = :orderId AND department = :department AND template_type = :templateType LIMIT 1`,
    { orderId, department, templateType },
  );
  return rows[0]?.pdf_path || null;
}

export async function buildFilters(whereParts, params, queryParams) {
  if (queryParams.order_no) {
    whereParts.push(`(o.order_number LIKE :orderNo OR o.order_id LIKE :orderNo)`);
    params.orderNo = `%${queryParams.order_no}%`;
  }
  if (queryParams.order_date) {
    whereParts.push(`DATE(o.order_created_at) = :orderDate`);
    params.orderDate = queryParams.order_date;
  }
  if (queryParams.delivery_date) {
    whereParts.push(`o.delivery_date = :deliveryDate`);
    params.deliveryDate = queryParams.delivery_date;
  }
  if (queryParams.delivery_slot) {
    whereParts.push(
      `(o.delivery_time LIKE :slot OR o.specific_delivery_time LIKE :slot OR CONCAT(COALESCE(o.delivery_time,''), ' ', COALESCE(o.specific_delivery_time,'')) LIKE :slot)`,
    );
    params.slot = `%${queryParams.delivery_slot}%`;
  }
}
