const { contextBridge, ipcRenderer } = require('electron');
// natural Hebrew voice for the app: text in, list of base64 MP3 parts out (null when offline)
contextBridge.exposeInMainWorld('machberet', {
  tts: (text) => ipcRenderer.invoke('tts', String(text).slice(0, 2000))
});
