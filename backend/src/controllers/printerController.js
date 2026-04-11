const { pool } = require('../config/db');

async function syncPrinters(req, res, next) {
  try {
    const { machine_id: machineId, printers } = req.body || {};
    if (!machineId || !Array.isArray(printers)) {
      return res.status(422).json({ success: false, message: 'machine_id and printers[] required' });
    }

    let newCount = 0;
    let updated = 0;

    for (const p of printers) {
      const name = p.printer_name;
      const status = p.status === 'offline' ? 'offline' : 'online';
      const [existing] = await pool.execute(
        'SELECT printer_id FROM printers WHERE printer_name = :name AND machine_id = :mid LIMIT 1',
        { name, mid: machineId }
      );
      if (existing.length) {
        await pool.execute(
          `UPDATE printers SET status = :status, updated_at = CURRENT_TIMESTAMP WHERE printer_id = :id`,
          { status, id: existing[0].printer_id }
        );
        updated += 1;
      } else {
        await pool.execute(
          `INSERT INTO printers (printer_name, machine_id, status, is_active, assigned_department)
           VALUES (:name, :mid, :status, TRUE, NULL)`,
          { name, mid: machineId, status }
        );
        newCount += 1;
      }
    }

    const io = req.app.get('ioFrontend');
    if (io) {
      io.emit('printers_updated', { machine_id: machineId });
    }

    res.json({
      success: true,
      message: 'Printers synced successfully',
      data: { synced: newCount + updated, new: newCount, updated },
    });
  } catch (e) {
    next(e);
  }
}

async function getPrinters(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT printer_id, printer_name, machine_id, status, is_active, assigned_department
       FROM printers ORDER BY printer_name`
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

async function postStatus(req, res, next) {
  try {
    const { machine_id: machineId, printer_name: printerName, status } = req.body || {};
    if (!machineId || !printerName || !status) {
      return res.status(422).json({ success: false, message: 'machine_id, printer_name, status required' });
    }
    const st = status === 'offline' ? 'offline' : 'online';
    await pool.execute(
      `UPDATE printers SET status = :st, updated_at = CURRENT_TIMESTAMP
       WHERE machine_id = :mid AND printer_name = :pn LIMIT 1`,
      { st, mid: machineId, pn: printerName }
    );

    const io = req.app.get('ioFrontend');
    if (io) {
      io.emit('printers_updated', { machine_id: machineId, printer_name: printerName, status: st });
    }

    res.json({ success: true, message: 'Status updated' });
  } catch (e) {
    next(e);
  }
}

async function assignPrinter(req, res, next) {
  try {
    const printerId = parseInt(req.params.printer_id, 10);
    const department = req.body && req.body.department;
    if (!department || !['dm', 'confectionery', 'design'].includes(department)) {
      return res.status(422).json({ success: false, message: 'Invalid department' });
    }

    const [rows] = await pool.execute('SELECT printer_id, printer_name FROM printers WHERE printer_id = :id', {
      id: printerId,
    });
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Printer not found' });
    }

    await pool.execute(
      'UPDATE printers SET assigned_department = :dept WHERE printer_id = :id',
      { dept: department, id: printerId }
    );

    res.json({
      success: true,
      message: `Printer assigned to ${department} department`,
      data: {
        printer_id: printerId,
        printer_name: rows[0].printer_name,
        assigned_department: department,
      },
    });
  } catch (e) {
    next(e);
  }
}

async function patchActive(req, res, next) {
  try {
    const printerId = parseInt(req.params.printer_id, 10);
    const active = req.body && req.body.is_active;
    if (typeof active !== 'boolean') {
      return res.status(422).json({ success: false, message: 'is_active boolean required' });
    }

    const [rows] = await pool.execute('SELECT printer_id, printer_name FROM printers WHERE printer_id = :id', {
      id: printerId,
    });
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Printer not found' });
    }

    await pool.execute('UPDATE printers SET is_active = :a WHERE printer_id = :id', {
      a: active,
      id: printerId,
    });

    res.json({
      success: true,
      message: active ? 'Printer activated' : 'Printer deactivated',
      data: { printer_id: printerId, is_active: active },
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  syncPrinters,
  getPrinters,
  postStatus,
  assignPrinter,
  patchActive,
};
