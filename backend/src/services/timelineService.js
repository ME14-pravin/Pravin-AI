import { query } from '../config/db.js';

export async function logTimeline(orderId, eventType, message, department = null, status = null) {
  await query(
    `INSERT INTO order_timeline (order_id, event_type, department, status, message)
     VALUES (:orderId, :eventType, :department, :status, :message)`,
    { orderId, eventType, department, status, message },
  );
}

export async function getTimeline(orderId) {
  return query(
    `SELECT id, order_id, event_type, department, status, message, timestamp
     FROM order_timeline WHERE order_id = :orderId ORDER BY timestamp ASC`,
    { orderId },
  );
}
