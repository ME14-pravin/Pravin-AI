import { query } from '../config/db.js';
import { emitToFrontend } from '../socket/socketBridge.js';
import { syncPrintersData, updatePrinterStatusData } from '../services/printerSyncService.js';

export async function syncPrinters(req, res, next) {
  try {
    const data = await syncPrintersData(req.body || {});
    res.json({
      success: true,
      message: 'Printers synced successfully',
      data,
    });
  } catch (e) {
    next(e);
  }
}

export async function getPrinters(req, res, next) {
  try {
    const rows = await query(
      `SELECT printer_id, printer_name, machine_id, status, is_active, assigned_department FROM printers ORDER BY printer_id ASC`,
      {},
    );
    const data = rows.map((r) => ({
      printer_id: r.printer_id,
      printer_name: r.printer_name,
      machine_id: r.machine_id,
      status: r.status,
      is_active: !!r.is_active,
      assigned_department: r.assigned_department,
    }));
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function postStatus(req, res, next) {
  try {
    await updatePrinterStatusData(req.body || {});
    res.json({ success: true, message: 'Status updated' });
  } catch (e) {
    next(e);
  }
}

export async function patchAssign(req, res, next) {
  try {
    const printerId = Number(req.params.printer_id);
    const department = req.body?.department;
    const rows = await query(`SELECT printer_id, printer_name FROM printers WHERE printer_id = :id LIMIT 1`, {
      id: printerId,
    });
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Printer not found' });
    }
    if (department === '' || department === null || department === undefined) {
      await query(`UPDATE printers SET assigned_department = NULL WHERE printer_id = :id`, { id: printerId });
      emitToFrontend('printers_updated', {});
      return res.json({
        success: true,
        message: 'Printer unassigned',
        data: {
          printer_id: printerId,
          printer_name: rows[0].printer_name,
          assigned_department: null,
        },
      });
    }
    if (!['dm', 'confectionery', 'design'].includes(department)) {
      return res.status(422).json({ success: false, message: 'Invalid department' });
    }
    await query(`UPDATE printers SET assigned_department = :dept WHERE printer_id = :id`, {
      dept: department,
      id: printerId,
    });
    emitToFrontend('printers_updated', {});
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

export async function patchActive(req, res, next) {
  try {
    const printerId = Number(req.params.printer_id);
    const isActive = req.body?.is_active;
    if (typeof isActive !== 'boolean') {
      return res.status(422).json({ success: false, message: 'is_active boolean required' });
    }
    await query(`UPDATE printers SET is_active = :a WHERE printer_id = :id`, {
      a: isActive ? 1 : 0,
      id: printerId,
    });
    emitToFrontend('printers_updated', {});
    res.json({ success: true, message: 'Printer active flag updated' });
  } catch (e) {
    next(e);
  }
}
