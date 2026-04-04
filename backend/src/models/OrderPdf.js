const db = require('../config/db');

class OrderPdf {
  static async create(orderId, department, templateType, pdfPath) {
    const sql = `
      INSERT INTO order_pdfs (order_id, department, template_type, pdf_path)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE pdf_path = VALUES(pdf_path), generated_at = CURRENT_TIMESTAMP
    `;
    await db.query(sql, [orderId, department, templateType, pdfPath]);
  }

  static async findByOrderAndDepartment(orderId, department, templateType = 'standard') {
    const sql = `
      SELECT * FROM order_pdfs 
      WHERE order_id = ? AND department = ? AND template_type = ?
    `;
    const rows = await db.query(sql, [orderId, department, templateType]);
    return rows.length > 0 ? rows[0] : null;
  }

  static async findLatestByOrderAndDepartment(orderId, department) {
    const sql = `
      SELECT * FROM order_pdfs 
      WHERE order_id = ? AND department = ?
      ORDER BY generated_at DESC
      LIMIT 1
    `;
    const rows = await db.query(sql, [orderId, department]);
    return rows.length > 0 ? rows[0] : null;
  }

  static async findAllByOrderId(orderId) {
    const sql = `SELECT * FROM order_pdfs WHERE order_id = ?`;
    return db.query(sql, [orderId]);
  }
}

module.exports = OrderPdf;
