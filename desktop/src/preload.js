const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('oma', {
  onStatus: (cb) => ipcRenderer.on('oma:status', (_, v) => cb(v)),
  onLog: (cb) => ipcRenderer.on('oma:log', (_, v) => cb(v)),
});
