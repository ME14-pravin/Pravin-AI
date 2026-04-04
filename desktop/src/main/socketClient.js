const { io } = require('socket.io-client');
const config = require('./config');
const printerManager = require('./printerManager');
const printExecutor = require('./printExecutor');

let socket = null;
let reconnectAttempts = 0;
let statusCallback = null;

function connect(onStatusChange) {
  statusCallback = onStatusChange;
  
  socket = io(config.backendUrl, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: config.maxReconnectAttempts,
    reconnectionDelay: config.reconnectInterval,
    reconnectionDelayMax: 30000
  });

  socket.on('connect', () => {
    console.log('Connected to backend:', socket.id);
    reconnectAttempts = 0;
    
    socket.emit('join_electron');
    
    syncPrinters();
    
    updateStatus('connected');
  });

  socket.on('disconnect', (reason) => {
    console.log('Disconnected from backend:', reason);
    updateStatus('disconnected');
  });

  socket.on('connect_error', (error) => {
    console.error('Connection error:', error.message);
    reconnectAttempts++;
    updateStatus('error');
  });

  socket.on('print_job', (job) => {
    console.log('Received print job:', job);
    
    printExecutor.executePrint(job, (result) => {
      socket.emit('print_status_update', result);
    });
  });

  socket.on('cancel_job', (data) => {
    console.log('Received cancel request:', data);
    printExecutor.cancelJob(data.job_id);
  });

  return socket;
}

async function syncPrinters() {
  if (!socket || !socket.connected) {
    console.log('Cannot sync printers: not connected');
    return;
  }

  const printers = await printerManager.detectPrinters();
  
  socket.emit('printer_sync', {
    machine_id: config.machineId,
    printers
  });
  
  console.log(`Synced ${printers.length} printers with backend`);
}

function updatePrinterStatus(printerName, status) {
  if (!socket || !socket.connected) return;
  
  socket.emit('printer_status', {
    machine_id: config.machineId,
    printer_name: printerName,
    status
  });
}

function updateStatus(status) {
  if (statusCallback) {
    statusCallback(status);
  }
}

function disconnect() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

function isConnected() {
  return socket && socket.connected;
}

function getSocket() {
  return socket;
}

module.exports = {
  connect,
  disconnect,
  syncPrinters,
  updatePrinterStatus,
  isConnected,
  getSocket
};
