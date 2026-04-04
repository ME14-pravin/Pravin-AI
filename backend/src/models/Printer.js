const db = require('../config/db');

class Printer {
  static async upsert(printerData) {
    const sql = `
      INSERT INTO printers (printer_name, machine_id, status, is_active)
      VALUES (?, ?, ?, TRUE)
      ON DUPLICATE KEY UPDATE 
        status = VALUES(status),
        updated_at = CURRENT_TIMESTAMP
    `;
    await db.query(sql, [
      printerData.printer_name,
      printerData.machine_id,
      printerData.status || 'offline'
    ]);
  }

  static async findAll() {
    const sql = `SELECT * FROM printers ORDER BY printer_name`;
    return db.query(sql);
  }

  static async findById(printerId) {
    const sql = `SELECT * FROM printers WHERE printer_id = ?`;
    const rows = await db.query(sql, [printerId]);
    return rows.length > 0 ? rows[0] : null;
  }

  static async findByDepartment(department) {
    const sql = `
      SELECT * FROM printers 
      WHERE assigned_department = ? AND is_active = TRUE AND status = 'online'
      LIMIT 1
    `;
    const rows = await db.query(sql, [department]);
    return rows.length > 0 ? rows[0] : null;
  }

  static async findByNameAndMachine(printerName, machineId) {
    const sql = `SELECT * FROM printers WHERE printer_name = ? AND machine_id = ?`;
    const rows = await db.query(sql, [printerName, machineId]);
    return rows.length > 0 ? rows[0] : null;
  }

  static async updateStatus(printerName, machineId, status) {
    const sql = `
      UPDATE printers SET status = ? 
      WHERE printer_name = ? AND machine_id = ?
    `;
    await db.query(sql, [status, printerName, machineId]);
  }

  static async assignDepartment(printerId, department) {
    if (department) {
      const clearSql = `UPDATE printers SET assigned_department = NULL WHERE assigned_department = ?`;
      await db.query(clearSql, [department]);
    }

    const sql = `UPDATE printers SET assigned_department = ? WHERE printer_id = ?`;
    await db.query(sql, [department, printerId]);
  }

  static async setActive(printerId, isActive) {
    const sql = `UPDATE printers SET is_active = ? WHERE printer_id = ?`;
    await db.query(sql, [isActive, printerId]);
  }

  static async syncPrinters(machineId, printers) {
    let newCount = 0;
    let updatedCount = 0;

    for (const printer of printers) {
      const existing = await this.findByNameAndMachine(printer.printer_name, machineId);
      
      if (existing) {
        await this.updateStatus(printer.printer_name, machineId, printer.status || 'online');
        updatedCount++;
      } else {
        await this.upsert({
          printer_name: printer.printer_name,
          machine_id: machineId,
          status: printer.status || 'online'
        });
        newCount++;
      }
    }

    return { synced: printers.length, new: newCount, updated: updatedCount };
  }
}

module.exports = Printer;
