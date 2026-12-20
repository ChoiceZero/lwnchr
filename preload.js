const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  load: () => ipcRenderer.invoke('store:load'),
  save: data => ipcRenderer.invoke('store:save', data),
  pick: kind => ipcRenderer.invoke('dialog:pick', kind),
  launch: game => ipcRenderer.invoke('game:launch', game),
  fetchMeta: (name, path) => ipcRenderer.invoke('meta:fetch', name, path),
  live: steamAppId => ipcRenderer.invoke('meta:live', steamAppId),
  info: () => ipcRenderer.invoke('app:info'),
  close: () => ipcRenderer.send('win:close'),
  open: url => ipcRenderer.send('open:url', url),
  onExit: cb => ipcRenderer.on('game:exited', (_, d) => cb(d)),
});
