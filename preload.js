const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('api', {
  load: () => ipcRenderer.invoke('store:load'),
  save: data => ipcRenderer.invoke('store:save', data),
  pick: kind => ipcRenderer.invoke('dialog:pick', kind),
  launch: game => ipcRenderer.invoke('game:launch', game),
  fetchMeta: (name, path) => ipcRenderer.invoke('meta:fetch', name, path),
  live: steamAppId => ipcRenderer.invoke('meta:live', steamAppId),
  info: () => ipcRenderer.invoke('app:info'),
  pathFor: file => webUtils.getPathForFile(file),
  scan: () => ipcRenderer.invoke('libraries:scan'),
  compat: () => ipcRenderer.invoke('compat:list'),
  close: () => ipcRenderer.send('win:close'),
  minimize: () => ipcRenderer.send('win:minimize'),
  fullscreen: () => ipcRenderer.send('win:fullscreen'),
  onFullscreen: cb => ipcRenderer.on('win:fullscreen', (_, on) => cb(on)),
  open: url => ipcRenderer.send('open:url', url),
  onExit: cb => ipcRenderer.on('game:exited', (_, d) => cb(d)),
});
