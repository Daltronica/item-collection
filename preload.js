const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  getItems:      () => ipcRenderer.invoke('get-items'),
  getConfig:     () => ipcRenderer.invoke('get-config'),
  browseForFile: () => ipcRenderer.invoke('browse-for-file')
})
