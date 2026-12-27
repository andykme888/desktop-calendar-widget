const { app, BrowserWindow, ipcMain, Notification } = require('electron');
const path = require('path');
let win;
function create() {
  win = new BrowserWindow({
    width: 380, height: 420, frame: false, transparent: true,
    alwaysOnTop: true, resizable: false, skipTaskbar: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
ipcMain.on('resize', (e, h) => { if (win) { const b = win.getBounds(); win.setBounds({ x: b.x, y: b.y, width: 380, height: h }); } });
ipcMain.on('set-top', (e, v) => { if (win) win.setAlwaysOnTop(!!v); });
ipcMain.on('set-opacity', (e, v) => { if (win) win.setOpacity(Math.max(0.5, Math.min(1, v))); });
ipcMain.on('quit', () => app.quit());
ipcMain.on('notify', (e, title, body) => { try { new Notification({ title, body }).show(); } catch (_) {} });
