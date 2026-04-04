const Printer = require('../models/Printer');
const printService = require('../services/printService');

function setupSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on('join_electron', () => {
      socket.join('electron');
      console.log(`Electron client joined: ${socket.id}`);
    });

    socket.on('join_frontend', () => {
      socket.join('frontend');
      console.log(`Frontend client joined: ${socket.id}`);
    });

    socket.on('printer_sync', async (data) => {
      try {
        const { machine_id, printers } = data;
        console.log(`Printer sync from ${machine_id}:`, printers);
        
        const result = await Printer.syncPrinters(machine_id, printers);
        
        io.emit('printers_updated', {
          machine_id,
          synced: result.synced
        });
      } catch (error) {
        console.error('Printer sync error:', error);
      }
    });

    socket.on('printer_status', async (data) => {
      try {
        const { machine_id, printer_name, status } = data;
        console.log(`Printer status update: ${printer_name} is ${status}`);
        
        await Printer.updateStatus(printer_name, machine_id, status);
        
        io.emit('printers_updated', {
          machine_id,
          printer_name,
          status
        });
      } catch (error) {
        console.error('Printer status update error:', error);
      }
    });

    socket.on('print_status_update', async (data) => {
      try {
        const { job_id, status, message, timestamp } = data;
        console.log(`Print job ${job_id} status: ${status}`);
        
        await printService.handlePrintResult(job_id, status, message);
      } catch (error) {
        console.error('Print status update error:', error);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
}

module.exports = { setupSocketHandlers };
