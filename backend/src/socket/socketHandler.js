const { pool } = require('../config/db');
const { logEvent } = require('../services/timelineService');
const { emitFrontendStatus } = require('../services/printService');

const DEPT_COL = {
  dm: 'dm_status',
  confectionery: 'confectionery_status',
  design: 'design_status',
};

async function setDepartmentStatus(orderId, department, status) {
  const col = DEPT_COL[department];
  if (!col) return;
  await pool.execute(`UPDATE order_department_status SET \`${col}\` = :status WHERE order_id = :orderId`, {
    status,
    orderId,
  });
}

function registerSocketHandlers(io, frontendNs, electronNs, app) {
  app.set('io', io);
  app.set('ioFrontend', frontendNs);
  app.set('ioElectron', electronNs);

  frontendNs.on('connection', (socket) => {
    socket.join('frontend_clients');
  });

  electronNs.on('connection', (socket) => {
    socket.join('electron_clients');

    socket.on('printer_sync', async (payload) => {
      try {
        const { machine_id: machineId, printers } = payload || {};
        if (!machineId || !Array.isArray(printers)) return;

        for (const p of printers) {
          const name = p.printer_name;
          const status = p.status === 'offline' ? 'offline' : 'online';
          const [existing] = await pool.execute(
            'SELECT printer_id FROM printers WHERE printer_name = :name AND machine_id = :mid LIMIT 1',
            { name, mid: machineId }
          );
          if (existing.length) {
            await pool.execute(
              `UPDATE printers SET status = :status WHERE printer_id = :id`,
              { status, id: existing[0].printer_id }
            );
          } else {
            await pool.execute(
              `INSERT INTO printers (printer_name, machine_id, status, is_active, assigned_department)
               VALUES (:name, :mid, :status, TRUE, NULL)`,
              { name, mid: machineId, status }
            );
          }
        }

        frontendNs.emit('printers_updated', { machine_id: machineId });
      } catch (e) {
        console.error('printer_sync', e);
      }
    });

    socket.on('printer_status', async (payload) => {
      try {
        const { machine_id: machineId, printer_name: printerName, status } = payload || {};
        if (!machineId || !printerName) return;
        const st = status === 'offline' ? 'offline' : 'online';
        await pool.execute(
          `UPDATE printers SET status = :st WHERE machine_id = :mid AND printer_name = :pn`,
          { st, mid: machineId, pn: printerName }
        );
        frontendNs.emit('printers_updated', { machine_id: machineId, printer_name: printerName, status: st });
      } catch (e) {
        console.error('printer_status', e);
      }
    });

    socket.on('print_status_update', async (payload) => {
      try {
        const { job_id: jobId, status, message, timestamp } = payload || {};
        if (!jobId) return;

        const mapStatus = (s) => {
          const u = String(s || '').toUpperCase();
          if (u === 'SUCCESS') return 'SUCCESS';
          if (u === 'FAILED' || u === 'FAILURE') return 'FAILED';
          if (u === 'CANCELLED' || u === 'CANCELED') return 'CANCELLED';
          return u;
        };

        const st = mapStatus(status);
        const [jobs] = await pool.execute(
          'SELECT * FROM print_jobs WHERE job_id = :jobId LIMIT 1',
          { jobId }
        );
        if (!jobs.length) return;
        const job = jobs[0];

        await pool.execute(
          `UPDATE print_jobs SET status = :st, error_message = :msg, updated_at = CURRENT_TIMESTAMP WHERE job_id = :jobId`,
          {
            st: st === 'SUCCESS' ? 'SUCCESS' : st === 'CANCELLED' ? 'CANCELLED' : 'FAILED',
            msg: message || null,
            jobId,
          }
        );

        const dept = job.department;
        const orderId = job.order_id;

        if (st === 'SUCCESS') {
          await setDepartmentStatus(orderId, dept, 'SUCCESS');
          await logEvent(orderId, 'PRINT_RESULT', dept, 'SUCCESS', message || 'Print completed successfully');
          emitFrontendStatus(app, orderId, dept, 'SUCCESS');
        } else if (st === 'CANCELLED') {
          await setDepartmentStatus(orderId, dept, 'PENDING');
          await logEvent(orderId, 'PRINT_CANCELLED', dept, 'CANCELLED', message || 'Print cancelled');
          emitFrontendStatus(app, orderId, dept, 'PENDING');
        } else {
          await setDepartmentStatus(orderId, dept, 'FAILED');
          await logEvent(orderId, 'PRINT_RESULT', dept, 'FAILED', message || 'Print failed');
          emitFrontendStatus(app, orderId, dept, 'FAILED');
        }
      } catch (e) {
        console.error('print_status_update', e);
      }
    });
  });
}

module.exports = { registerSocketHandlers };
