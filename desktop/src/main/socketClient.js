const { io } = require('socket.io-client');

function createSocketClient({ backendUrl, machineId, onPrintJob, onCancelJob, onConnectState }) {
  let socket;
  let attempt = 0;

  const connect = () => {
    socket = io(`${backendUrl}/electron`, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: Math.min(30000, 1000 * 2 ** Math.min(attempt, 5)),
    });

    socket.on('connect', () => {
      attempt = 0;
      onConnectState?.(true);
    });

    socket.on('disconnect', () => {
      onConnectState?.(false);
    });

    socket.on('connect_error', () => {
      attempt += 1;
      onConnectState?.(false);
    });

    socket.on('print_job', (payload) => {
      onPrintJob?.(payload, socket);
    });

    socket.on('cancel_job', (payload) => {
      onCancelJob?.(payload);
    });
  };

  connect();

  return {
    getSocket: () => socket,
    emitPrinterSync: (printers) => {
      socket?.emit('printer_sync', { machine_id: machineId, printers });
    },
    emitPrinterStatus: (printer_name, status) => {
      socket?.emit('printer_status', { machine_id: machineId, printer_name, status });
    },
    emitPrintResult: (payload) => {
      socket?.emit('print_status_update', payload);
    },
  };
}

module.exports = { createSocketClient };
