const { app, BrowserWindow, ipcMain, Notification, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
let win, tray, quitting = false;
if (process.platform === 'win32') app.setAppUserModelId('com.andykme.desktop-calendar');
function toggleWin() { if (!win) return; if (win.isVisible()) win.hide(); else { win.show(); win.focus(); } }
function create() {
  win = new BrowserWindow({
    width: 400, height: 514, frame: false, transparent: true,
    alwaysOnTop: true, resizable: false, skipTaskbar: true, icon: path.join(__dirname, 'icon.png'),
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.on('close', (e) => { if (!quitting) { e.preventDefault(); win.hide(); } });
  // 系统托盘（右下角小图标），不占任务栏
  try {
    const icon = nativeImage.createFromPath(path.join(__dirname, 'icon.png'));
    tray = new Tray(icon);
    tray.setToolTip('桌面日历');
    const menu = Menu.buildFromTemplate([
      { label: '显示/隐藏日历', click: toggleWin },
      { type: 'separator' },
      { label: '退出', click: () => { quitting = true; app.quit(); } }
    ]);
    tray.setContextMenu(menu);
    tray.on('click', toggleWin);
  } catch (_) {}
}
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) { app.quit(); } else {
  app.on('second-instance', () => { if (win) { win.show(); win.focus(); } });
  app.whenReady().then(create);
}
app.on('window-all-closed', (e) => { /* 托盘常驻，不退出 */ });
ipcMain.on('resize', (e, h) => { if (win) { const b = win.getBounds(); win.setBounds({ x: b.x, y: b.y, width: 400, height: h }); } });
ipcMain.on('set-top', (e, v) => { if (win) win.setAlwaysOnTop(!!v); });
ipcMain.on('set-opacity', (e, v) => { if (win) win.setOpacity(Math.max(0.5, Math.min(1, v))); });
ipcMain.on('hide', () => { if (win) win.hide(); });
ipcMain.on('quit', () => { quitting = true; app.quit(); });
ipcMain.handle('get-login-item', () => { try { return app.getLoginItemSettings({ path: process.execPath }).openAtLogin; } catch (_) { return false; } });
ipcMain.handle('set-login-item', (e, v) => { try { app.setLoginItemSettings({ openAtLogin: !!v, path: process.execPath }); return app.getLoginItemSettings({ path: process.execPath }).openAtLogin; } catch (_) { return false; } });
ipcMain.on('notify', (e, title, body) => { try { const n = new Notification({ title, body, icon: path.join(__dirname, 'icon.png'), silent: false, timeoutType: 'never', urgency: 'critical' }); n.on('click', () => { if (win) { win.show(); win.focus(); } }); n.show(); if (win) { win.show(); win.flashFrame(true); setTimeout(() => win.flashFrame(false), 3000); } } catch (_) {} });
