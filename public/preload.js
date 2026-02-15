const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  startAutomation: (config) => ipcRenderer.invoke('start-automation', config),
  stopAutomation: (instanceId) => ipcRenderer.invoke('stop-automation', instanceId),
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  onAutomationUpdate: (callback) => {
    ipcRenderer.on('automation-update', (event, data) => callback(data));
  },
  onAutomationComplete: (callback) => {
    ipcRenderer.on('automation-complete', (event, data) => callback(data));
  },
  onAutomationError: (callback) => {
    ipcRenderer.on('automation-error', (event, data) => callback(data));
  },
});
