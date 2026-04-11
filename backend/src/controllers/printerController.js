import { pool } from '../config/db.js';
import { emitToFrontend } from '../socket/socketRegistry.js';

export async function syncPrintersFromBody(body) {
  const { machine_id, printers } = body;
  if (!machine_id || !Array.isArray(printers)) {
    return { success: false, message: 'Invalid body' };
  }
  let newCount = 0;
  let updated = 0;
  for (const p of printers) {
    const name = p.printer_name;
    const status = p.status === 'offline' ? 'offline' : 'online';
    const [existing] = await pool.execute(
      `SELECT printer_id FROM printers WHERE printer_name = ? AND machine_id = ?`,
      [name, machine_id],
    );
    if (existing.length) {
      await pool.execute(`UPDATE printers SET status = ? WHERE printer_id = ?`, [
        status,
        existing[0].printer_id,
      ]);
      updated += 1;
    } else {
      await pool.execute(
        `INSERT INTO printers (printer_name, machine_id, status, is_active) VALUES (?, ?, ?, TRUE)`,
        [name, machine_id, status],
      );
      newCount += 1;
    }
  }
  emitToFrontend('printers_updated', {});
  return {
    success: true,
    message: 'Printers synced successfully',
    data: { synced: printers.length, new: newCount, updated },
  };
}

export async function postSync(req, res, next) {
  try {
    const result = await syncPrintersFromBody(req.body);
    if (!result.success) return res.status(422).json(result);
    return res.json(result);
  } catch (e) {
    next(e);
  }
}

export async function listPrinters(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT printer_id, printer_name, machine_id, status, is_active, assigned_department FROM printers ORDER BY printer_name`,
    );
    res.json({
      success: true,
      data: rows.map((r) => ({
        printer_id: r.printer_id,
        printer_name: r.printer_name,
        machine_id: r.machine_id,
        status: r.status,
        is_active: Boolean(r.is_active),
        assigned_department: r.assigned_department,
      })),
    });
  } catch (e) {
    next(e);
  }
}

export async function postStatus(req, res, next) {
  try {
    const { machine_id, printer_name, status } = req.body || {};
    if (!machine_id || !printer_name) {
      return res.status(422).json({ success: false, message: 'Invalid body' });
    }
    const st = status === 'offline' ? 'offline' : 'online';
    await pool.execute(
      `UPDATE printers SET status = ? WHERE machine_id = ? AND printer_name = ?`,
      [st, machine_id, printer_name],
    );
    emitToFrontend('printers_updated', {});
    res.json({ success: true, message: 'Status updated' });
  } catch (e) {
    next(e);
  }
}

export async function assignPrinter(req, res, next) {
  try {
    const id = req.params.printer_id;
    const body = req.body || {};
    if (!Object.prototype.hasOwnProperty.call(body, 'department')) {
      return res.status(422).json({ success: false, message: 'department required' });
    }
    const department = body.department;
    const [rows] = await pool.execute(`SELECT printer_id, printer_name FROM printers WHERE printer_id = ?`, [
      id,
    ]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Printer not found' });
    const dept = department === '' || department === null ? null : department;
    await pool.execute(`UPDATE printers SET assigned_department = ? WHERE printer_id = ?`, [dept, id]);
    emitToFrontend('printers_updated', {});
    res.json({
      success: true,
      message: `Printer assigned to ${department} department`,
      data: {
        printer_id: Number(id),
        printer_name: rows[0].printer_name,
        assigned_department: dept,
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function toggleActive(req, res, next) {
  try {
    const id = req.params.printer_id;
    const active = Boolean(req.body?.active);
    const [rows] = await pool.execute(`SELECT printer_id FROM printers WHERE printer_id = ?`, [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Printer not found' });
    await pool.execute(`UPDATE printers SET is_active = ? WHERE printer_id = ?`, [active ? 1 : 0, id]);
    emitToFrontend('printers_updated', {});
    res.json({ success: true, data: { printer_id: Number(id), is_active: active } });
  } catch (e) {
    next(e);
  }
}
