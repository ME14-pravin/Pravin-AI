const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const config = require('./config');
const socketClient = require('./socketClient');
const printerManager = require('./printerManager');
const printExecutor = require('./printExecutor');

let mainWindow = null;
let tray = null;
let printerCheckInterval = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 600,
    height: 500,
    minWidth: 400,
    minHeight: 400,
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, '..', '..', 'assets', 'icon.png'),
    title: 'OMA Print Agent'
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  const iconPath = path.join(__dirname, '..', '..', 'assets', 'icon.png');
  let icon;
  
  try {
    icon = nativeImage.createFromPath(iconPath);
    if (icon.isEmpty()) {
      icon = nativeImage.createEmpty();
    }
  } catch (e) {
    icon = nativeImage.createEmpty();
  }

  tray = new Tray(icon);
  
  const contextMenu = Menu.buildFromTemplate([
    { 
      label: 'Show Window', 
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      }
    },
    { type: 'separator' },
    { 
      label: 'Sync Printers', 
      click: () => socketClient.syncPrinters()
    },
    { type: 'separator' },
    { 
      label: 'Quit', 
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setToolTip('OMA Print Agent');
  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });
}

function setupIPC() {
  ipcMain.handle('get-status', () => {
    return {
      connected: socketClient.isConnected(),
      machineId: config.machineId,
      backendUrl: config.backendUrl
    };
  });

  ipcMain.handle('get-printers', () => {
    return printerManager.getCachedPrinters();
  });

  ipcMain.handle('get-active-jobs', () => {
    return printExecutor.getActiveJobs();
  });

  ipcMain.handle('sync-printers', async () => {
    await socketClient.syncPrinters();
    return printerManager.getCachedPrinters();
  });
}

function startPrinterMonitoring() {
  printerCheckInterval = setInterval(async () => {
    const oldPrinters = printerManager.getCachedPrinters();
    const newPrinters = await printerManager.detectPrinters();

    const hasChanges = JSON.stringify(oldPrinters) !== JSON.stringify(newPrinters);
    
    if (hasChanges) {
      console.log('Printer changes detected, syncing...');
      socketClient.syncPrinters();
      
      if (mainWindow) {
        mainWindow.webContents.send('printers-updated', newPrinters);
      }
    }
  }, config.printerCheckInterval);
}

function sendStatusToRenderer(status) {
  if (mainWindow) {
    mainWindow.webContents.send('connection-status', status);
  }
}

app.whenReady().then(async () => {
  createWindow();
  createTray();
  setupIPC();

  socketClient.connect(sendStatusToRenderer);

  await printerManager.detectPrinters();
  
  startPrinterMonitoring();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  app.isQuitting = true;
  
  if (printerCheckInterval) {
    clearInterval(printerCheckInterval);
  }
  
  socketClient.disconnect();
});
