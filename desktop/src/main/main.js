const { app, Tray, Menu, BrowserWindow, nativeImage } = require('electron');
const path = require('path');
const config = require('./config');
const { getLocalPrinters } = require('./printerManager');
const { printPdfFromUrl } = require('./printExecutor');
const { connectElectronSocket } = require('./socketClient');

const recentJobs = [];
const cancelTokens = new Map();

function pushLog(entry) {
  recentJobs.unshift({ ...entry, at: new Date().toISOString() });
  if (recentJobs.length > 20) recentJobs.pop();
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('oma-log', recentJobs);
  }
}

let mainWindow = null;
let tray = null;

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

function buildTray() {
  try {
    const img = nativeImage.createEmpty();
    tray = new Tray(img);
    tray.setToolTip('OMA Print Agent');
    tray.setContextMenu(
      Menu.buildFromTemplate([
        {
          label: 'Show',
          click: () => {
            if (mainWindow) mainWindow.show();
          },
        },
        { type: 'separator' },
        { label: 'Quit', click: () => app.quit() },
      ])
    );
  } catch {
    /* tray optional on some Windows setups */
  }
}

let lastPrinterSnapshot = '';

async function detectAndSync(syncPrinters) {
  const printers = await getLocalPrinters();
  const snap = JSON.stringify(printers);
  if (snap !== lastPrinterSnapshot) {
    lastPrinterSnapshot = snap;
    await syncPrinters(printers);
    pushLog({ type: 'sync', message: `Synced ${printers.length} printer(s)` });
  }
}

app.whenReady().then(() => {
  createWindow();
  buildTray();

  const { syncPrinters } = connectElectronSocket({
    backendUrl: config.backendUrl,
    machineId: config.machineId,
    onCancelJob: ({ job_id }) => {
      cancelTokens.set(job_id, true);
    },
    onPrintJob: (job, report) => {
      (async () => {
        try {
          cancelTokens.set(job.job_id, false);
          await printPdfFromUrl({
            pdfUrl: job.pdf_url,
            printerName: job.printer_name,
            backendUrl: config.backendUrl,
          });
          if (cancelTokens.get(job.job_id)) {
            report({
              job_id: job.job_id,
              status: 'CANCELLED',
              message: 'Cancelled',
            });
            pushLog({ type: 'print', job_id: job.job_id, status: 'CANCELLED' });
          } else {
            report({
              job_id: job.job_id,
              status: 'SUCCESS',
              message: 'Printed successfully',
            });
            pushLog({ type: 'print', job_id: job.job_id, status: 'SUCCESS' });
          }
        } catch (e) {
          report({
            job_id: job.job_id,
            status: 'FAILED',
            message: e.message || 'Print failed',
          });
          pushLog({ type: 'print', job_id: job.job_id, status: 'FAILED', message: e.message });
        }
      })();
    },
  });

  detectAndSync(syncPrinters);
  setInterval(() => detectAndSync(syncPrinters), config.printerCheckInterval);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
