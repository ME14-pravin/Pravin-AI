const db = require('../config/db');

class OrderTimeline {
  static async create(eventData) {
    const sql = `
      INSERT INTO order_timeline (order_id, event_type, department, status, message)
      VALUES (?, ?, ?, ?, ?)
    `;
    await db.query(sql, [
      eventData.order_id,
      eventData.event_type,
      eventData.department || null,
      eventData.status || null,
      eventData.message
    ]);
  }

  static async findByOrderId(orderId) {
    const sql = `
      SELECT id, order_id, event_type, department, status, message, timestamp
      FROM order_timeline 
      WHERE order_id = ?
      ORDER BY timestamp ASC
    `;
    return db.query(sql, [orderId]);
  }
}

module.exports = OrderTimeline;
