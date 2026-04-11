import { machineRoom, setNamespaces } from './socketBridge.js';
import { handlePrintStatusUpdate } from '../services/printService.js';
import { syncPrintersData, updatePrinterStatusData } from '../services/printerSyncService.js';

export function registerSocket(io) {
  const electronNs = io.of('/electron');
  const frontendNs = io.of('/frontend');
  setNamespaces(electronNs, frontendNs);

  electronNs.on('connection', (socket) => {
    socket.on('printer_sync', async (data) => {
      try {
        const machineId = data?.machine_id;
        if (machineId) {
          socket.data.machineId = machineId;
          socket.join(machineRoom(machineId));
        }
        await syncPrintersData(data || {});
      } catch (e) {
        console.error('printer_sync', e);
      }
    });

    socket.on('printer_status', async (data) => {
      try {
        await updatePrinterStatusData(data || {});
      } catch (e) {
        console.error('printer_status', e);
      }
    });

    socket.on('print_status_update', async (payload) => {
      try {
        await handlePrintStatusUpdate(payload || {});
      } catch (e) {
        console.error('print_status_update', e);
      }
    });
  });

  frontendNs.on('connection', () => {});
}
