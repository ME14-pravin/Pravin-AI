import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { startSocketBridge } from './socketClient.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow;
let bridge;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 520,
    height: 640,
    webPreferences: {
      preload: path.join(__dirname, '../preload.cjs'),
      contextIsolation: true,
    },
  });
  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
}

app.whenReady().then(() => {
  createWindow();
  bridge = startSocketBridge({
    onLog: (entry) => {
      mainWindow?.webContents.send('oma:log', entry);
    },
    onConnection: (ok) => {
      mainWindow?.webContents.send('oma:status', { connected: ok });
    },
  });

  ipcMain.handle('oma:get-status', () => ({ ok: true }));

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    bridge?.stop();
    app.quit();
  }
});
