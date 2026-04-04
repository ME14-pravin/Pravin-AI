const db = require('../config/db');

class OrderLineItem {
  static async createMany(orderId, lineItems) {
    if (!lineItems || lineItems.length === 0) return;

    const sql = `
      INSERT INTO order_line_items (
        order_id, shopify_line_item_id, title, variant_title, quantity,
        price, sku, product_id, variant_id, image_url, properties
      ) VALUES ?
    `;

    const values = lineItems.map(item => [
      orderId,
      item.id ? String(item.id) : null,
      item.title || 'Unknown Product',
      item.variant_title || null,
      item.quantity || 1,
      parseFloat(item.price) || 0,
      item.sku || null,
      item.product_id ? String(item.product_id) : null,
      item.variant_id ? String(item.variant_id) : null,
      item.image_url || null,
      item.properties ? JSON.stringify(item.properties) : null
    ]);

    const pool = await db.getPool();
    await pool.query(sql, [values]);
  }

  static async findByOrderId(orderId) {
    const sql = `SELECT * FROM order_line_items WHERE order_id = ?`;
    const rows = await db.query(sql, [orderId]);
    return rows.map(row => {
      if (row.properties && typeof row.properties === 'string') {
        row.properties = JSON.parse(row.properties);
      }
      return row;
    });
  }
}

module.exports = OrderLineItem;
