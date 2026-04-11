import { query } from '../config/db.js';
import { emitToFrontend } from '../socket/socketBridge.js';

export async function syncPrintersData({ machine_id, printers }) {
  if (!machine_id || !Array.isArray(printers)) {
    const err = new Error('machine_id and printers[] required');
    err.statusCode = 422;
    throw err;
  }
  let newCount = 0;
  let updated = 0;
  for (const p of printers) {
    const name = p.printer_name;
    if (!name) continue;
    const existing = await query(
      `SELECT printer_id FROM printers WHERE printer_name = :name AND machine_id = :machineId LIMIT 1`,
      { name, machineId: machine_id },
    );
    if (existing.length) {
      await query(
        `UPDATE printers SET status = :status, updated_at = CURRENT_TIMESTAMP WHERE printer_id = :id`,
        { status: p.status === 'offline' ? 'offline' : 'online', id: existing[0].printer_id },
      );
      updated += 1;
    } else {
      await query(
        `INSERT INTO printers (printer_name, machine_id, status, is_active) VALUES (:name, :machineId, :status, TRUE)`,
        {
          name,
          machineId: machine_id,
          status: p.status === 'offline' ? 'offline' : 'online',
        },
      );
      newCount += 1;
    }
  }
  emitToFrontend('printers_updated', { machine_id });
  return { synced: printers.length, new: newCount, updated };
}

export async function updatePrinterStatusData({ machine_id, printer_name, status }) {
  if (!machine_id || !printer_name) {
    const err = new Error('machine_id and printer_name required');
    err.statusCode = 422;
    throw err;
  }
  const st = status === 'offline' ? 'offline' : 'online';
  await query(
    `UPDATE printers SET status = :st WHERE machine_id = :mid AND printer_name = :pname`,
    { st, mid: machine_id, pname: printer_name },
  );
  emitToFrontend('printers_updated', { machine_id });
}
