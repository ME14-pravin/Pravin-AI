const { pool } = require('../config/db');

async function logEvent(orderId, eventType, department, status, message) {
  await pool.execute(
    `INSERT INTO order_timeline (order_id, event_type, department, status, message)
     VALUES (:orderId, :eventType, :department, :status, :message)`,
    {
      orderId,
      eventType,
      department: department || null,
      status: status || null,
      message,
    }
  );
}

module.exports = { logEvent };
