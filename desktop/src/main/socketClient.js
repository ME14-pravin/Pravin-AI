const { io } = require('socket.io-client');

function connectElectronSocket({ backendUrl, machineId, onPrintJob, onCancelJob }) {
  const pendingStatus = [];
  let socket = null;
  let lastPrinterPayload = null;

  function flushPending() {
    while (pendingStatus.length && socket && socket.connected) {
      const p = pendingStatus.shift();
      socket.emit('print_status_update', p);
    }
  }

  socket = io(`${backendUrl.replace(/\/$/, '')}/electron`, {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 5000,
    reconnectionAttempts: Infinity,
  });

  socket.on('connect', () => {
    flushPending();
    if (lastPrinterPayload && socket.connected) {
      socket.emit('printer_sync', lastPrinterPayload);
    }
  });

  socket.on('print_job', (job) => {
    onPrintJob(job, (result) => {
      const payload = {
        job_id: result.job_id,
        status: result.status,
        message: result.message,
        timestamp: new Date().toISOString(),
      };
      if (socket && socket.connected) {
        socket.emit('print_status_update', payload);
      } else {
        pendingStatus.push(payload);
      }
    });
  });

  socket.on('cancel_job', (payload) => {
    onCancelJob(payload);
  });

  async function syncPrinters(printers) {
    lastPrinterPayload = { machine_id: machineId, printers };
    if (socket && socket.connected) {
      socket.emit('printer_sync', lastPrinterPayload);
    }
  }

  function emitPrinterStatus(printer_name, status) {
    if (socket && socket.connected) {
      socket.emit('printer_status', { machine_id: machineId, printer_name, status });
    }
  }

  return { socket: () => socket, syncPrinters, emitPrinterStatus };
}

module.exports = { connectElectronSocket };
