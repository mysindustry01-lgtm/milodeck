'use strict';
/*
 * MiloDeck — aplikasi orisinal buatan Milo, TIDAK RESMI.
 * Tidak berafiliasi dengan FNATIX atau Meta. Akun Muse disiapkan pengguna sendiri.
 * Setiap slot memakai partisi sesi Electron terpisah (persist:milodeck-accN)
 * sehingga cookie/login/storage tiap akun tidak tercampur.
 */
const { app, BrowserWindow, dialog, ipcMain, session, shell, powerSaveBlocker } = require('electron');
const fs = require('fs');
const path = require('path');

// Anti-idle saat jendela diminimize: jangan perlambat timer/renderer
// di latar, dan cegah suspensi aplikasi oleh sistem.
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
let ecoBlockerId = null;
function setEcoMode(eco) {
  try {
    if (eco) {
      if (ecoBlockerId !== null && powerSaveBlocker.isStarted(ecoBlockerId)) {
        powerSaveBlocker.stop(ecoBlockerId);
      }
      ecoBlockerId = null;
    } else if (ecoBlockerId === null) {
      ecoBlockerId = powerSaveBlocker.start('prevent-app-suspension');
    }
  } catch { /* abaikan */ }
  return { eco: Boolean(eco) };
}
app.whenReady().then(() => setEcoMode(false));
ipcMain.handle('set-eco-mode', (_event, eco) => setEcoMode(Boolean(eco)));

const SLOT_COUNT = 10;
const PARTITIONS = [...Array.from({ length: SLOT_COUNT }, (_, i) => `persist:milodeck-acc${i + 1}`), 'persist:milodeck-wa'];

// Domain yang boleh dimuat di dalam webview slot. Di luar daftar ini,
// navigasi dibatalkan dan URL dibuka di browser sistem.
const ALLOWED_HOSTS = [
  'muse.ai',
  'meta.com',
  'facebook.com',
  'instagram.com',
  'accounts.google.com',
  'whatsapp.com',
  'whatsapp.net'
];

function isAllowedUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol === 'about:' || u.protocol === 'data:' || u.protocol === 'blob:') return true;
    if (u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    return ALLOWED_HOSTS.some((h) => host === h || host.endsWith('.' + h));
  } catch {
    return false;
  }
}

function isSafeExternalUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

let mainWindow = null;

// ---------- Log unduhan (30 terakhir, disimpan di userData) ----------
function downloadLogPath() {
  return path.join(app.getPath('userData'), 'downloads-log.json');
}
function readDownloadLog() {
  try {
    const parsed = JSON.parse(fs.readFileSync(downloadLogPath(), 'utf8'));
    return Array.isArray(parsed) ? parsed.slice(0, 30) : [];
  } catch {
    return [];
  }
}
function appendDownloadLog(entry) {
  const log = [entry, ...readDownloadLog()].slice(0, 30);
  try {
    fs.mkdirSync(path.dirname(downloadLogPath()), { recursive: true });
    fs.writeFileSync(downloadLogPath(), JSON.stringify(log, null, 2), 'utf8');
  } catch {
    /* log gagal ditulis tidak boleh mengganggu unduhan */
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('download-log', log);
  }
  return log;
}

function uniqueDownloadPath(filename) {
  const dir = app.getPath('downloads');
  const safe = path.basename(filename || 'unduhan').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_') || 'unduhan';
  const ext = path.extname(safe);
  const stem = ext ? safe.slice(0, -ext.length) : safe;
  let candidate = path.join(dir, safe);
  let n = 1;
  while (fs.existsSync(candidate)) {
    candidate = path.join(dir, `${stem} (${n})${ext}`);
    n += 1;
  }
  return candidate;
}

// Keputusan izin media yang sudah dikonfirmasi pengguna, per partisi+izin+origin.
const permissionDecisions = new Map();

// User-agent desktop Windows/Chrome (versi Chrome = Chromium Electron ini)
// agar muse.ai/Meta menyajikan layout desktop, bukan layout mobile besar.
const DESKTOP_UA = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${process.versions.chrome} Safari/537.36`;

function configureSession(partition, slot) {
  const ses = session.fromPartition(partition);
  ses.setUserAgent(DESKTOP_UA);

  // Izin webview: kamera/mikrofon hanya untuk muse.ai dan setelah konfirmasi
  // pengguna (keputusan diingat selama aplikasi berjalan). Izin lain ditolak,
  // kecuali fullscreen dan clipboard-sanitized-write dari muse.ai.
  ses.setPermissionRequestHandler(async (webContents, permission, callback, details) => {
    const requestingUrl = (details && details.requestingUrl) || webContents.getURL() || '';
    let origin = '';
    try { origin = new URL(requestingUrl).origin; } catch { /* abaikan */ }
    const fromMuse = isAllowedUrl(requestingUrl) && /muse\.ai$/i.test(new URL(requestingUrl).hostname);

    if ((permission === 'media' || permission === 'camera' || permission === 'microphone') && fromMuse) {
      const key = `${partition}|${permission}|${origin}`;
      if (permissionDecisions.has(key)) return callback(permissionDecisions.get(key));
      const mediaTypes = (details && details.mediaTypes) || [];
      const what = mediaTypes.length ? mediaTypes.join(' + ') : 'kamera/mikrofon';
      const result = await dialog.showMessageBox(mainWindow, {
        type: 'question',
        buttons: ['Izinkan', 'Tolak'],
        defaultId: 1,
        cancelId: 1,
        title: 'Permintaan izin',
        message: `Slot Akun ${slot} (muse.ai) meminta akses ${what}. Izinkan?`,
        detail: 'Keputusan ini diingat selama aplikasi berjalan. Tutup aplikasi untuk mengatur ulang.'
      });
      const allowed = result.response === 0;
      permissionDecisions.set(key, allowed);
      return callback(allowed);
    }
    if ((permission === 'fullscreen' || permission === 'clipboard-sanitized-write') && fromMuse) {
      return callback(true);
    }
    return callback(false);
  });
  ses.setPermissionCheckHandler((webContents, permission, requestingOrigin) => {
    if (permission === 'fullscreen' || permission === 'clipboard-sanitized-write') {
      return /muse\.ai$/i.test(new URL(requestingOrigin || 'https://invalid').hostname);
    }
    return false;
  });

  // Unduhan dari slot mana pun disimpan ke folder Downloads pengguna.
  ses.on('will-download', (event, item) => {
    const filename = item.getFilename() || 'unduhan';
    const savePath = uniqueDownloadPath(filename);
    item.setSavePath(savePath);
    let sourceHost = '';
    try { sourceHost = new URL(item.getURL()).hostname; } catch { /* abaikan */ }
    item.once('done', (_e, state) => {
      appendDownloadLog({
        slot,
        filename: path.basename(savePath),
        path: savePath,
        state, // completed | cancelled | interrupted
        sourceHost,
        time: new Date().toISOString()
      });
    });
  });
}


// ---------- Update UI otomatis (v1.3) ----------
// Cangkang aplikasi (Electron) tetap di PC pengguna. Tampilan/fitur
// (renderer, ±200 KB) diperbarui dari repo GitHub yang diatur pengguna:
// manifest + hash SHA-256 diverifikasi sebelum dipasang ke userData.
// Update rusak otomatis dibuang dan aplikasi kembali ke UI bawaan.
const crypto = require('crypto');
function uiDir(name) { return path.join(app.getPath('userData'), name); }
function currentUiVersion() {
  try {
    return JSON.parse(fs.readFileSync(path.join(uiDir('ui-current'), 'version.json'), 'utf8')).version || null;
  } catch { return null; }
}
function compareVersion(a, b) {
  const pa = String(a || '0').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i += 1) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0) ? 1 : -1;
  }
  return 0;
}
async function fetchBuffer(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'MiloDeck' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} saat mengambil ${url}`);
  return Buffer.from(await res.arrayBuffer());
}
ipcMain.handle('ui-update-status', async () => ({
  shellVersion: app.getVersion(),
  uiVersion: currentUiVersion() || app.getVersion(),
  usingUpdatedUi: Boolean(currentUiVersion())
}));
ipcMain.handle('ui-update-apply', async (_event, repo) => {
  const clean = String(repo || '').trim();
  if (!/^[\w.-]+\/[\w.-]+$/.test(clean)) throw new Error('Format repo harus owner/nama-repo');
  const base = `https://raw.githubusercontent.com/${clean}/main/`;
  const manifest = JSON.parse((await fetchBuffer(base + 'update/manifest.json')).toString('utf8'));
  const current = currentUiVersion() || app.getVersion();
  if (compareVersion(manifest.version, current) <= 0) {
    return { updated: false, version: current, message: 'Sudah versi terbaru.' };
  }
  if (compareVersion(app.getVersion(), manifest.minShell || '0.0.0') < 0) {
    return { updated: false, needsShell: true, version: manifest.version,
      message: `Update ${manifest.version} butuh cangkang aplikasi ${manifest.minShell} atau lebih baru (download besar sekali lagi).` };
  }
  const allowed = { 'renderer/index.html': 'index.html', 'renderer/app.js': 'app.js', 'renderer/styles.css': 'styles.css' };
  const staging = uiDir('ui-staging');
  fs.rmSync(staging, { recursive: true, force: true });
  fs.mkdirSync(staging, { recursive: true });
  for (const file of manifest.files || []) {
    const dest = allowed[file.path];
    if (!dest || dest !== file.dest) throw new Error('Manifest berisi file tidak dikenal: ' + file.path);
    const data = await fetchBuffer(base + file.path);
    const hash = crypto.createHash('sha256').update(data).digest('hex');
    if (hash !== String(file.sha256 || '').toLowerCase()) {
      fs.rmSync(staging, { recursive: true, force: true });
      throw new Error('Hash tidak cocok untuk ' + file.path + ', update dibatalkan.');
    }
    fs.writeFileSync(path.join(staging, dest), data);
  }
  fs.writeFileSync(path.join(staging, 'version.json'),
    JSON.stringify({ version: manifest.version, installedAt: new Date().toISOString() }, null, 2));
  fs.rmSync(uiDir('ui-backup'), { recursive: true, force: true });
  if (fs.existsSync(uiDir('ui-current'))) fs.renameSync(uiDir('ui-current'), uiDir('ui-backup'));
  fs.renameSync(staging, uiDir('ui-current'));
  return { updated: true, version: manifest.version, message: `Update UI ${manifest.version} terpasang. Restart MiloDeck untuk memakainya.` };
});
ipcMain.handle('restart-app', async () => { app.relaunch(); app.exit(0); });

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 980,
    minHeight: 640,
    backgroundColor: '#10121a',
    title: 'MiloDeck (Tidak Resmi)',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: true,
      backgroundThrottling: false
    }
  });
  mainWindow.setMenuBarVisibility(false);
  const bundledIndex = path.join(__dirname, 'renderer', 'index.html');
  const updatedIndex = path.join(uiDir('ui-current'), 'index.html');
  if (fs.existsSync(updatedIndex)) {
    mainWindow.loadFile(updatedIndex);
    mainWindow.webContents.once('did-fail-load', (_e, _code, _desc, _url, isMainFrame) => {
      if (!isMainFrame) return;
      try { fs.rmSync(uiDir('ui-current'), { recursive: true, force: true }); } catch { /* abaikan */ }
      mainWindow.loadFile(bundledIndex);
    });
  } else {
    mainWindow.loadFile(bundledIndex);
  }

  // Link dari UI utama tidak pernah membuka jendela Electron baru.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isSafeExternalUrl(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) {
      event.preventDefault();
      if (isSafeExternalUrl(url)) shell.openExternal(url);
    }
  });

  // Kunci preferensi setiap webview tamu: tanpa Node, tanpa preload,
  // dan partisi harus salah satu partisi slot yang dikenal.
  mainWindow.webContents.on('will-attach-webview', (event, webPreferences, params) => {
    if (!PARTITIONS.includes(params.partition)) {
      event.preventDefault();
      return;
    }
    delete webPreferences.preload;
    webPreferences.nodeIntegration = false;
    webPreferences.contextIsolation = true;
    webPreferences.sandbox = true;
    webPreferences.backgroundThrottling = false;
  });
}

// Pembatasan navigasi untuk isi webview (guest).
app.on('web-contents-created', (_event, contents) => {
  if (contents.getType() !== 'webview') return;
  contents.on('will-navigate', (event, url) => {
    if (!isAllowedUrl(url)) {
      event.preventDefault();
      if (isSafeExternalUrl(url)) shell.openExternal(url);
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('external-opened', url);
      }
    }
  });
  // Popup dari halaman slot ditangani renderer (dimuat di slot yang sama agar
  // cookie partisi tidak hilang, atau dibuka eksternal). Di sini tolak jendela baru.
  contents.setWindowOpenHandler(({ url }) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('guest-new-window', { guestId: contents.id, url });
    }
    return { action: 'deny' };
  });
});

// ---------- IPC (semua argumen divalidasi di main process) ----------
function validSlot(slot) {
  return Number.isInteger(slot) && slot >= 1 && slot <= SLOT_COUNT;
}

ipcMain.handle('clear-session', async (_event, slot) => {
  if (!validSlot(slot)) throw new Error('Slot tidak valid');
  const ses = session.fromPartition(PARTITIONS[slot - 1]);
  await ses.clearStorageData();
  await ses.clearCache();
  await ses.clearAuthCache();
  for (const key of [...permissionDecisions.keys()]) {
    if (key.startsWith(PARTITIONS[slot - 1] + '|')) permissionDecisions.delete(key);
  }
  return true;
});

ipcMain.handle('open-external', async (_event, url) => {
  if (!isSafeExternalUrl(url)) throw new Error('URL tidak aman');
  await shell.openExternal(url);
  return true;
});

ipcMain.handle('get-info', async () => ({
  userData: app.getPath('userData'),
  downloads: app.getPath('downloads'),
  appVersion: app.getVersion(),
  electronVersion: process.versions.electron,
  chromeVersion: process.versions.chrome,
  platform: process.platform
}));

ipcMain.handle('get-downloads', async () => readDownloadLog());

// ---------- Proxy manual (milik pengguna sendiri) & cek IP ----------
// Konfigurasi disimpan di userData/proxy.json. Password tidak pernah ditulis
// ke log dan tidak dikembalikan ke renderer (hanya status terpasang/tidak).
function proxyConfigPath() {
  return path.join(app.getPath('userData'), 'proxy.json');
}
function readProxyConfig() {
  try {
    const parsed = JSON.parse(fs.readFileSync(proxyConfigPath(), 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}
function writeProxyConfig(config) {
  fs.mkdirSync(path.dirname(proxyConfigPath()), { recursive: true });
  fs.writeFileSync(proxyConfigPath(), JSON.stringify(config, null, 2), 'utf8');
}
function buildProxyRules(cfg) {
  if (!cfg || !cfg.host || !cfg.port) return '';
  const protocol = ['http', 'https', 'socks4', 'socks5'].includes(cfg.protocol) ? cfg.protocol : 'http';
  const auth = cfg.username
    ? `${encodeURIComponent(cfg.username)}${cfg.password ? ':' + encodeURIComponent(cfg.password) : ''}@`
    : '';
  return `${protocol}://${auth}${cfg.host}:${cfg.port}`;
}
function validateProxy(cfg) {
  if (!cfg || typeof cfg !== 'object') throw new Error('Konfigurasi proxy tidak valid');
  const host = String(cfg.host || '').trim();
  const port = Number(cfg.port);
  if (!/^[A-Za-z0-9.-]+$/.test(host)) throw new Error('Host proxy tidak valid');
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Port proxy tidak valid');
  return {
    protocol: ['http', 'https', 'socks4', 'socks5'].includes(cfg.protocol) ? cfg.protocol : 'http',
    host,
    port,
    username: String(cfg.username || '').slice(0, 200),
    password: String(cfg.password || '').slice(0, 500)
  };
}
async function applyProxy(slot, cfg) {
  const ses = session.fromPartition(PARTITIONS[slot - 1]);
  if (!cfg) {
    await ses.setProxy({ mode: 'direct' });
  } else {
    await ses.setProxy({ proxyRules: buildProxyRules(cfg), proxyBypassRules: '<local>' });
  }
}
async function applySavedProxies() {
  const config = readProxyConfig();
  for (let slot = 1; slot <= SLOT_COUNT; slot += 1) {
    const cfg = config[String(slot)] || config.all || null;
    try { await applyProxy(slot, cfg); } catch { /* proxy rusak tidak boleh mencegah aplikasi terbuka */ }
  }
}
function publicProxyStatus() {
  const config = readProxyConfig();
  const describe = (cfg) => (cfg ? { protocol: cfg.protocol, host: cfg.host, port: cfg.port, hasAuth: Boolean(cfg.username) } : null);
  const perSlot = {};
  for (let slot = 1; slot <= SLOT_COUNT; slot += 1) perSlot[slot] = describe(config[String(slot)] || null);
  return { all: describe(config.all || null), perSlot };
}

ipcMain.handle('proxy-status', async () => publicProxyStatus());

ipcMain.handle('proxy-set', async (_event, payload) => {
  const config = readProxyConfig();
  if (payload && payload.scope === 'all') {
    config.all = validateProxy(payload.config);
    writeProxyConfig(config);
    await applySavedProxies();
  } else if (payload && validSlot(payload.slot)) {
    config[String(payload.slot)] = validateProxy(payload.config);
    writeProxyConfig(config);
    await applyProxy(payload.slot, config[String(payload.slot)]);
  } else {
    throw new Error('Target proxy tidak valid');
  }
  return publicProxyStatus();
});

ipcMain.handle('proxy-clear', async (_event, payload) => {
  const config = readProxyConfig();
  if (payload && payload.scope === 'all') {
    delete config.all;
    writeProxyConfig(config);
    await applySavedProxies();
  } else if (payload && validSlot(payload.slot)) {
    delete config[String(payload.slot)];
    writeProxyConfig(config);
    await applyProxy(payload.slot, config.all || null);
  } else {
    throw new Error('Target proxy tidak valid');
  }
  return publicProxyStatus();
});

// Cek IP keluar memakai sesi slot itu sendiri (termasuk proxynya) ke layanan
// publik api.ipify.org. Aplikasi ini TIDAK menyediakan VPN/Tor sendiri.
ipcMain.handle('check-ip', async (_event, slot) => {
  if (!validSlot(slot)) throw new Error('Slot tidak valid');
  const ses = session.fromPartition(PARTITIONS[slot - 1]);
  const started = Date.now();
  const response = await ses.fetch('https://api.ipify.org?format=json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Layanan cek IP menjawab HTTP ${response.status}`);
  const data = await response.json();
  return { slot, ip: String(data.ip || ''), ms: Date.now() - started, service: 'api.ipify.org' };
});

ipcMain.handle('open-vpn-settings', async () => {
  if (process.platform !== 'win32') return false;
  await shell.openExternal('ms-settings:network-vpn');
  return true;
});

// Cek update: hanya memeriksa rilis GitHub dari repo yang dikonfigurasi
// pengguna sendiri. Tidak mengunduh/menjalankan installer otomatis.
ipcMain.handle('check-update', async (_event, repo) => {
  const match = String(repo || '').trim().match(/^(?:https:\/\/github\.com\/)?([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/);
  if (!match) throw new Error('Format repo harus owner/nama-repo');
  const [, owner, name] = match;
  const response = await fetch(`https://api.github.com/repos/${owner}/${name}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'MiloDeck' }
  });
  if (response.status === 404) throw new Error('Repo/rilis tidak ditemukan');
  if (!response.ok) throw new Error(`GitHub menjawab HTTP ${response.status}`);
  const data = await response.json();
  return {
    currentVersion: app.getVersion(),
    latestTag: String(data.tag_name || ''),
    releaseName: String(data.name || ''),
    publishedAt: String(data.published_at || ''),
    url: String(data.html_url || '')
  };
});

app.whenReady().then(async () => {
  PARTITIONS.forEach((partition, i) => configureSession(partition, i < SLOT_COUNT ? i + 1 : 0));
  await applySavedProxies();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
