const db = require('../config/db');

class OrderDepartmentStatus {
  static async create(orderId, statuses) {
    const sql = `
      INSERT INTO order_department_status (order_id, dm_status, confectionery_status, design_status)
      VALUES (?, ?, ?, ?)
    `;
    await db.query(sql, [
      orderId,
      statuses.dm || 'PENDING',
      statuses.confectionery || 'PENDING',
      statuses.design || 'PENDING'
    ]);
  }

  static async findByOrderId(orderId) {
    const sql = `SELECT * FROM order_department_status WHERE order_id = ?`;
    const rows = await db.query(sql, [orderId]);
    return rows.length > 0 ? rows[0] : null;
  }

  static async updateStatus(orderId, department, status) {
    const validDepartments = ['dm', 'confectionery', 'design'];
    if (!validDepartments.includes(department)) {
      throw new Error(`Invalid department: ${department}`);
    }

    const column = `${department}_status`;
    const sql = `UPDATE order_department_status SET ${column} = ? WHERE order_id = ?`;
    await db.query(sql, [status, orderId]);
  }

  static async getStatus(orderId, department) {
    const status = await this.findByOrderId(orderId);
    if (!status) return null;
    return status[`${department}_status`];
  }
}

module.exports = OrderDepartmentStatus;
