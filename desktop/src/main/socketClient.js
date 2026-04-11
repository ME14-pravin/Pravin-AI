import { io } from 'socket.io-client';
import { config } from './config.js';
import { detectPrinters } from './printerManager.js';
import { executePrintJob } from './printExecutor.js';

const pendingStatus = [];

export function startSocketBridge({ onLog, onConnection }) {
  const url = config.backendUrl;
  const socket = io(`${url}/electron`, {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: config.reconnectInterval,
    reconnectionAttempts: Infinity,
  });

  const flushPending = () => {
    while (pendingStatus.length && socket.connected) {
      const p = pendingStatus.shift();
      socket.emit('print_status_update', p);
    }
  };

  const syncPrinters = async () => {
    const printers = await detectPrinters();
    socket.emit('printer_sync', {
      machine_id: config.machineId,
      printers,
    });
    onLog?.({ type: 'sync', printers });
  };

  socket.on('connect', () => {
    onConnection?.(true);
    onLog?.({ type: 'connect' });
    flushPending();
    syncPrinters().catch((e) => onLog?.({ type: 'error', message: String(e) }));
  });

  socket.on('disconnect', () => {
    onConnection?.(false);
    onLog?.({ type: 'disconnect' });
  });

  socket.on('print_job', async (job) => {
    onLog?.({ type: 'job', job });
    const ts = new Date().toISOString();
    try {
      await executePrintJob({
        backendUrl: url,
        pdf_url: job.pdf_url,
        printer_name: job.printer_name,
      });
      const payload = {
        job_id: job.job_id,
        status: 'SUCCESS',
        message: 'Printed successfully',
        timestamp: ts,
      };
      if (socket.connected) socket.emit('print_status_update', payload);
      else pendingStatus.push(payload);
    } catch (e) {
      const payload = {
        job_id: job.job_id,
        status: 'FAILED',
        message: String(e?.message || e),
        timestamp: ts,
      };
      if (socket.connected) socket.emit('print_status_update', payload);
      else pendingStatus.push(payload);
    }
  });

  socket.on('cancel_job', (payload) => {
    onLog?.({ type: 'cancel', payload });
  });

  const interval = setInterval(() => {
    if (socket.connected) {
      syncPrinters().catch(() => {});
    }
  }, config.printerCheckInterval);

  return {
    socket,
    stop: () => {
      clearInterval(interval);
      socket.disconnect();
    },
    syncPrinters,
  };
}
