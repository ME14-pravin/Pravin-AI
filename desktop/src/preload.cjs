const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('oma', {
  onLog: (cb) => ipcRenderer.on('oma:log', (_e, data) => cb(data)),
  onStatus: (cb) => ipcRenderer.on('oma:status', (_e, data) => cb(data)),
});
