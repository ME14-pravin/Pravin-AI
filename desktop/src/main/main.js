const { app, BrowserWindow, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const config = require('./config');
const printerManager = require('./printerManager');
const { executePrint } = require('./printExecutor');
const { createSocketClient } = require('./socketClient');

const pendingCancels = new Set();
let mainWindow;
let tray;
let socketApi;
let recentJobs = [];

function pushLog(entry) {
  recentJobs.unshift(entry);
  recentJobs = recentJobs.slice(0, 20);
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('oma:log', recentJobs);
  }
}

async function syncPrinters() {
  if (!socketApi) return;
  const printers = await printerManager.getPrintersForSync(config.machineId);
  socketApi.emitPrinterSync(printers);
  pushLog({ ts: new Date().toISOString(), type: 'sync', message: `Printers synced (${printers.length})` });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 520,
    height: 640,
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload.js'),
      contextIsolation: true,
    },
  });
  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
}

function createTray() {
  try {
    const icon = nativeImage.createEmpty();
    tray = new Tray(icon);
    tray.setToolTip('OMA Print Agent');
    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: 'Show', click: () => mainWindow?.show() },
        { type: 'separator' },
        { label: 'Quit', click: () => app.quit() },
      ]),
    );
  } catch {
    /* tray optional */
  }
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  socketApi = createSocketClient({
    backendUrl: config.backendUrl,
    machineId: config.machineId,
    onConnectState: (online) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('oma:status', { online });
      }
      if (online) syncPrinters();
    },
    onCancelJob: ({ job_id }) => {
      pendingCancels.add(job_id);
      pushLog({ ts: new Date().toISOString(), type: 'cancel', message: `Cancel requested ${job_id}` });
    },
    onPrintJob: async (job, socket) => {
      const { job_id, printer_name, pdf_url } = job;
      if (pendingCancels.has(job_id)) {
        pendingCancels.delete(job_id);
        socketApi.emitPrintResult({
          job_id,
          status: 'CANCELLED',
          message: 'Cancelled before print',
          timestamp: new Date().toISOString(),
        });
        return;
      }
      try {
        await executePrint({ backendUrl: config.backendUrl, pdf_url, printer_name });
        socketApi.emitPrintResult({
          job_id,
          status: 'SUCCESS',
          message: 'Printed successfully',
          timestamp: new Date().toISOString(),
        });
        pushLog({ ts: new Date().toISOString(), type: 'print', message: `OK ${job_id}` });
      } catch (e) {
        socketApi.emitPrintResult({
          job_id,
          status: 'FAILED',
          message: e.message || 'Print failed',
          timestamp: new Date().toISOString(),
        });
        pushLog({ ts: new Date().toISOString(), type: 'print', message: `FAIL ${job_id}: ${e.message}` });
      }
    },
  });

  syncPrinters();
  setInterval(syncPrinters, config.printerCheckInterval);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
