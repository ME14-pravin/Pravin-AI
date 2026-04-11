const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('oma', {
  onLog: (fn) => {
    ipcRenderer.on('oma-log', (_e, entries) => fn(entries));
  },
});
