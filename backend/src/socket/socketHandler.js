import { registerSocketNamespaces, emitToFrontend } from './socketRegistry.js';
import * as printService from '../services/printService.js';
import { syncPrintersFromBody } from '../controllers/printerController.js';
import { pool } from '../config/db.js';

export function attachSockets(io) {
  const { electronNs, frontendNs } = registerSocketNamespaces(io);

  electronNs.on('connection', (socket) => {
    socket.on('printer_sync', async (payload) => {
      try {
        await syncPrintersFromBody(payload);
      } catch (e) {
        console.error('printer_sync error', e);
      }
    });

    socket.on('printer_status', async (payload) => {
      try {
        const { machine_id, printer_name, status } = payload || {};
        if (!machine_id || !printer_name) return;
        const st = status === 'offline' ? 'offline' : 'online';
        await pool.execute(
          `UPDATE printers SET status = ? WHERE machine_id = ? AND printer_name = ?`,
          [st, machine_id, printer_name],
        );
        emitToFrontend('printers_updated', {});
      } catch (e) {
        console.error('printer_status error', e);
      }
    });

    socket.on('print_status_update', async (payload) => {
      try {
        await printService.handlePrintStatusUpdate(payload || {});
      } catch (e) {
        console.error('print_status_update error', e);
      }
    });
  });

  frontendNs.on('connection', () => {
    /* optional ack */
  });
}
