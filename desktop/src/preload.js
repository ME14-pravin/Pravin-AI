const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getStatus: () => ipcRenderer.invoke('get-status'),
  getPrinters: () => ipcRenderer.invoke('get-printers'),
  getActiveJobs: () => ipcRenderer.invoke('get-active-jobs'),
  syncPrinters: () => ipcRenderer.invoke('sync-printers'),
  
  onConnectionStatus: (callback) => {
    ipcRenderer.on('connection-status', (event, status) => callback(status));
  },
  
  onPrintersUpdated: (callback) => {
    ipcRenderer.on('printers-updated', (event, printers) => callback(printers));
  }
});
