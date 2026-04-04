const db = require('../config/db');

class PrintJob {
  static async create(jobData) {
    const sql = `
      INSERT INTO print_jobs (job_id, order_id, department, printer_id, template_type, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    await db.query(sql, [
      jobData.job_id,
      jobData.order_id,
      jobData.department,
      jobData.printer_id || null,
      jobData.template_type || 'standard',
      jobData.status || 'QUEUED'
    ]);
    return jobData.job_id;
  }

  static async findByJobId(jobId) {
    const sql = `SELECT * FROM print_jobs WHERE job_id = ?`;
    const rows = await db.query(sql, [jobId]);
    return rows.length > 0 ? rows[0] : null;
  }

  static async findByOrderId(orderId) {
    const sql = `SELECT * FROM print_jobs WHERE order_id = ? ORDER BY created_at DESC`;
    return db.query(sql, [orderId]);
  }

  static async updateStatus(jobId, status, errorMessage = null) {
    const sql = `
      UPDATE print_jobs 
      SET status = ?, error_message = ?
      WHERE job_id = ?
    `;
    await db.query(sql, [status, errorMessage, jobId]);
  }

  static async cancelPendingJobs(orderId) {
    const sql = `
      UPDATE print_jobs 
      SET status = 'CANCELLED'
      WHERE order_id = ? AND status IN ('QUEUED', 'IN-PROGRESS')
    `;
    const result = await db.query(sql, [orderId]);
    return result.affectedRows || 0;
  }

  static async findPendingByOrderAndDepartment(orderId, department) {
    const sql = `
      SELECT * FROM print_jobs 
      WHERE order_id = ? AND department = ? AND status IN ('QUEUED', 'IN-PROGRESS')
      ORDER BY created_at DESC
      LIMIT 1
    `;
    const rows = await db.query(sql, [orderId, department]);
    return rows.length > 0 ? rows[0] : null;
  }
}

module.exports = PrintJob;
