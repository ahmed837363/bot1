const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  openExternalLink: (url) => ipcRenderer.invoke('open-external-link', url),
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  onOAuthCallback: (callback) => ipcRenderer.on('oauth-callback', (event, data) => callback(data)),
  onOAuthError: (callback) => ipcRenderer.on('oauth-error', (event, data) => callback(data)),
});
