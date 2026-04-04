const db = require('../config/db');

class Order {
  static async create(orderData) {
    const sql = `
      INSERT INTO orders (
        order_id, order_number, customer_name, customer_email, customer_phone,
        delivery_date, delivery_time, specific_delivery_time, delivery_day,
        delivery_link, delivery_related, product_related, delivery_instructions,
        shipping_method, shipping_address, notes, reserved, order_created_at, raw_payload
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const params = [
      orderData.order_id,
      orderData.order_number,
      orderData.customer_name,
      orderData.customer_email || null,
      orderData.customer_phone || null,
      orderData.delivery_date || null,
      orderData.delivery_time || null,
      orderData.specific_delivery_time || null,
      orderData.delivery_day || null,
      orderData.delivery_link || null,
      orderData.delivery_related || null,
      orderData.product_related || null,
      orderData.delivery_instructions || null,
      orderData.shipping_method || null,
      orderData.shipping_address ? JSON.stringify(orderData.shipping_address) : null,
      orderData.notes || null,
      orderData.reserved || false,
      orderData.order_created_at,
      orderData.raw_payload ? JSON.stringify(orderData.raw_payload) : null
    ];

    const result = await db.query(sql, params);
    return result.insertId;
  }

  static async findByOrderId(orderId) {
    const sql = `SELECT * FROM orders WHERE order_id = ?`;
    const rows = await db.query(sql, [orderId]);
    if (rows.length > 0) {
      const order = rows[0];
      if (order.shipping_address && typeof order.shipping_address === 'string') {
        order.shipping_address = JSON.parse(order.shipping_address);
      }
      if (order.raw_payload && typeof order.raw_payload === 'string') {
        order.raw_payload = JSON.parse(order.raw_payload);
      }
      return order;
    }
    return null;
  }

  static async getOrdersWithStatus(options = {}) {
    const { page = 1, limit = 20, filters = {}, actionRequired = false } = options;
    const offset = (page - 1) * limit;
    
    let whereClause = 'WHERE o.is_cancelled = FALSE';
    const params = [];

    if (actionRequired) {
      whereClause += ` AND (
        ods.dm_status IN ('PENDING', 'FAILED', 'IN-PROGRESS')
        OR ods.confectionery_status IN ('PENDING', 'FAILED', 'IN-PROGRESS')
        OR ods.design_status IN ('PENDING', 'FAILED', 'IN-PROGRESS')
      )`;
    }

    if (filters.order_no) {
      whereClause += ' AND o.order_number LIKE ?';
      params.push(`%${filters.order_no}%`);
    }

    if (filters.order_date) {
      whereClause += ' AND DATE(o.order_created_at) = ?';
      params.push(filters.order_date);
    }

    if (filters.delivery_date) {
      whereClause += ' AND o.delivery_date = ?';
      params.push(filters.delivery_date);
    }

    if (filters.delivery_slot) {
      whereClause += ' AND (o.delivery_time LIKE ? OR o.specific_delivery_time LIKE ?)';
      params.push(`%${filters.delivery_slot}%`, `%${filters.delivery_slot}%`);
    }

    const countSql = `
      SELECT COUNT(*) as total
      FROM orders o
      JOIN order_department_status ods ON o.order_id = ods.order_id
      ${whereClause}
    `;
    const countResult = await db.query(countSql, params);
    const total = countResult[0].total;

    const sql = `
      SELECT 
        o.id, o.order_id, o.order_number, o.customer_name,
        o.order_created_at, o.delivery_date, o.delivery_time,
        o.specific_delivery_time, o.reserved, o.is_ignored,
        ods.dm_status, ods.confectionery_status, ods.design_status
      FROM orders o
      JOIN order_department_status ods ON o.order_id = ods.order_id
      ${whereClause}
      ORDER BY o.order_created_at DESC
      LIMIT ? OFFSET ?
    `;
    params.push(limit, offset);
    
    const orders = await db.query(sql, params);

    return {
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  static async getOrderDetail(orderId) {
    const orderSql = `
      SELECT o.*, ods.dm_status, ods.confectionery_status, ods.design_status
      FROM orders o
      JOIN order_department_status ods ON o.order_id = ods.order_id
      WHERE o.order_id = ?
    `;
    const orderRows = await db.query(orderSql, [orderId]);
    if (orderRows.length === 0) return null;

    const order = orderRows[0];
    if (order.shipping_address && typeof order.shipping_address === 'string') {
      order.shipping_address = JSON.parse(order.shipping_address);
    }

    const lineItemsSql = `SELECT * FROM order_line_items WHERE order_id = ?`;
    const lineItems = await db.query(lineItemsSql, [orderId]);
    order.line_items = lineItems.map(item => {
      if (item.properties && typeof item.properties === 'string') {
        item.properties = JSON.parse(item.properties);
      }
      return item;
    });

    const pdfsSql = `SELECT department, template_type, pdf_path FROM order_pdfs WHERE order_id = ?`;
    const pdfs = await db.query(pdfsSql, [orderId]);
    order.pdfs = {
      dm_pdf_path: null,
      confectionery_pdf_path: null,
      design_pdf_path: null
    };
    pdfs.forEach(pdf => {
      order.pdfs[`${pdf.department}_pdf_path`] = pdf.pdf_path;
    });

    return order;
  }

  static async updateIgnoreStatus(orderId, ignored) {
    const sql = `UPDATE orders SET is_ignored = ? WHERE order_id = ?`;
    await db.query(sql, [ignored, orderId]);
  }

  static async updateCancelledStatus(orderId, cancelled) {
    const sql = `UPDATE orders SET is_cancelled = ? WHERE order_id = ?`;
    await db.query(sql, [cancelled, orderId]);
  }
}

module.exports = Order;
