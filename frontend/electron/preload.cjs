const { contextBridge, ipcRenderer } = require('electron');

// Expose safe desktop APIs to React frontend if needed
contextBridge.exposeInMainWorld('electronDesktopAPI', {
  isDesktop: true,
  platform: process.platform,
});
