const { app, BrowserWindow, Menu, shell, ipcMain, net } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) app.quit();

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 700,
    minHeight: 560,
    title: 'המחברת שלי',
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: '#efe6ff',
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, spellcheck: false, preload: path.join(__dirname, 'preload.js') }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  // keep the child inside the app: external links open in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) { e.preventDefault(); shell.openExternal(url); } });
}

// ---- natural Hebrew voice (online), with a cache so letter names play instantly ----
const cache = new Map();
function chunks(text) {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const out = []; let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > 180 && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  return out.flatMap(c => c.length > 180 ? c.match(/.{1,180}/g) : [c]);
}
async function ttsPart(t) {
  if (cache.has(t)) return cache.get(t);
  const url = 'https://translate.google.com/translate_tts?ie=UTF-8&tl=iw&client=tw-ob&q=' + encodeURIComponent(t);
  const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await net.fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error('tts ' + res.status);
    const b64 = Buffer.from(await res.arrayBuffer()).toString('base64');
    if (cache.size > 400) cache.delete(cache.keys().next().value);
    cache.set(t, b64);
    return b64;
  } finally { clearTimeout(timer); }
}
ipcMain.handle('tts', async (_e, text) => {
  try { const parts = chunks(String(text)); return parts.length ? await Promise.all(parts.map(ttsPart)) : null; }
  catch (err) { return null; }
});

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
