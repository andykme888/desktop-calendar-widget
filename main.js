const { app, BrowserWindow, ipcMain, Notification } = require('electron');
const path = require('path');
let win;
if (process.platform === 'win32') app.setAppUserModelId('com.andykme.desktop-calendar');
function create() {
  win = new BrowserWindow({
    width: 400, height: 514, frame: false, transparent: true,
    alwaysOnTop: true, resizable: false, skipTaskbar: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
ipcMain.on('resize', (e, h) => { if (win) { const b = win.getBounds(); win.setBounds({ x: b.x, y: b.y, width: 400, height: h }); } });
ipcMain.on('set-top', (e, v) => { if (win) win.setAlwaysOnTop(!!v); });
ipcMain.on('set-opacity', (e, v) => { if (win) win.setOpacity(Math.max(0.5, Math.min(1, v))); });
ipcMain.on('quit', () => app.quit());
ipcMain.handle('get-login-item', () => { try { return app.getLoginItemSettings({ path: process.execPath }).openAtLogin; } catch (_) { return false; } });
ipcMain.handle('set-login-item', (e, v) => { try { app.setLoginItemSettings({ openAtLogin: !!v, path: process.execPath }); return app.getLoginItemSettings({ path: process.execPath }).openAtLogin; } catch (_) { return false; } });
ipcMain.on('notify', (e, title, body) => { try { const n = new Notification({ title, body, silent: false, timeoutType: 'never', urgency: 'critical' }); n.on('click', () => { if (win) { win.show(); win.focus(); } }); n.show(); if (win) { win.show(); win.flashFrame(true); setTimeout(() => win.flashFrame(false), 3000); } } catch (_) {} });
