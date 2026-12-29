'use strict';
const { contextBridge, ipcRenderer } = require('electron');

// API sempit untuk renderer UI utama. Renderer tidak punya akses Node.
contextBridge.exposeInMainWorld('api', {
  clearSession: (slot) => ipcRenderer.invoke('clear-session', slot),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  getInfo: () => ipcRenderer.invoke('get-info'),
  getDownloads: () => ipcRenderer.invoke('get-downloads'),
  proxyStatus: () => ipcRenderer.invoke('proxy-status'),
  proxySet: (payload) => ipcRenderer.invoke('proxy-set', payload),
  proxyClear: (payload) => ipcRenderer.invoke('proxy-clear', payload),
  checkIp: (slot) => ipcRenderer.invoke('check-ip', slot),
  openVpnSettings: () => ipcRenderer.invoke('open-vpn-settings'),
  checkUpdate: (repo) => ipcRenderer.invoke('check-update', repo),
  uiUpdateStatus: () => ipcRenderer.invoke('ui-update-status'),
  uiUpdateApply: (repo) => ipcRenderer.invoke('ui-update-apply', repo),
  restartApp: () => ipcRenderer.invoke('restart-app'),
  setEcoMode: (eco) => ipcRenderer.invoke('set-eco-mode', eco),
  onDownloadLog: (callback) => {
    ipcRenderer.on('download-log', (_event, log) => callback(log));
  },
  onExternalOpened: (callback) => {
    ipcRenderer.on('external-opened', (_event, url) => callback(url));
  },
  onGuestNewWindow: (callback) => {
    ipcRenderer.on('guest-new-window', (_event, payload) => callback(payload));
  }
});
