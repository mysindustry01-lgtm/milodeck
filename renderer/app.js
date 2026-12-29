'use strict';
/* MiloDeck — aplikasi orisinal buatan Milo untuk Muhammad (tidak resmi). Semua data tim/konten/
   skill/statistik di bawah disimpan lokal (localStorage renderer ini). */

const SLOT_COUNT = 10;
const MUSE_HOME = 'https://muse.ai';
const ALLOWED_HOSTS = ['muse.ai', 'meta.com', 'facebook.com', 'instagram.com', 'accounts.google.com', 'whatsapp.com', 'whatsapp.net'];
const SLOT_COLORS = ['#c77414', '#3a86ff', '#8338ec', '#00b4a2', '#e05260', '#f5b942', '#06d6a0', '#ef476f', '#118ab2', '#f77f00'];

// User-agent desktop Windows/Chrome agar muse.ai/Meta menyajikan layout
// desktop, bukan layout mobile besar. Versi Chrome diambil dari Chromium
// Electron yang sedang berjalan (bukan nomor karangan).
const DESKTOP_UA = (() => {
  const m = /Chrome\/(\d+\.\d+\.\d+\.\d+)/.exec(navigator.userAgent || '');
  const chrome = m ? m[1] : '130.0.0.0';
  return `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chrome} Safari/537.36`;
})();

const I18N = {
  id: {
    brandSub: 'by Milo', navAccounts: 'Akun', navBroadcast: 'Broadcast',
    navContent: 'Stok Konten', navSkills: 'Skill', navSessions: 'Sesi', navSettings: 'Pengaturan',
    sidebarNote: '10 slot · sesi terpisah', accountsTitle: 'Akun',
    accountsDesc: 'Setiap slot membuka muse.ai dengan cookie dan loginnya sendiri. Klik slot untuk membuka.',
    back: '← Akun', reload: 'Muat ulang', checkToken: 'Cek token', openBrowser: 'Browser sistem',
    closeRam: 'Tutup tab RAM', fitScreen: 'Pas layar', broadcastDesc: 'Kirim satu pesan berurutan ke slot terpilih lewat kotak pesan Muse. Gunakan @NamaSlot untuk mengarahkan hanya ke slot yang disebut.',
    roomFilter: 'Filter ruangan', sendBroadcast: 'Kirim Broadcast',
    talkDesc: 'Ruang tim lokal. Prompt dikirim ke slot Muse terpilih; balasan yang berhasil dibaca dari halaman slot ditampilkan sebagai pesan tim. Ini bukan integrasi resmi dan pembacaan balasan bersifat best-effort.',
    rooms: 'Ruangan Divisi', create: 'Buat', roomSlots: 'Slot di ruangan aktif', rename: 'Ganti nama',
    delete: 'Hapus ruangan', createPoll: 'Buat polling', pollSend: 'Kirim pertanyaan ke slot ruangan',
    sendToTeam: 'Kirim ke slot ruangan', contentTitle: 'Stok Konten',
    contentDesc: 'Papan kanban lokal. Semua kartu disimpan di komputer ini.',
    addCard: 'Tambah kartu', cancel: 'Batal', sendCardTo: 'Kirim kartu ke slot',
    skillsTitle: 'Daftar Skill',
    skillsDesc: 'Perpustakaan skill lokal milikmu sendiri (teks). Impor, pratinjau, ekspor, lalu transfer isinya ke slot Muse terpilih lewat kotak pesan.',
    importFile: 'Impor file teks', saveSkill: 'Simpan skill', transferTo: 'Transfer ke slot',
    monitorDesc: 'Pemakaian dibaca dari teks halaman akun (buka Settings/Usage di slot bila angka tidak terbaca). Bukan API resmi.',
    checkWarm: 'Cek semua slot warm', checkPermCards: 'Cek kartu izin Muse',
    statsTitle: 'Statistik Aktivitas Tim (lokal)', approvalTitle: 'Pusat Approval Lokal',
    approvalDesc: 'Approval di sini hanya untuk aksi di dalam aplikasi ini (broadcast/konten/talk bila diaktifkan di Pengaturan). Aplikasi ini tidak pernah mengklik Setuju otomatis pada kartu izin Muse — pembayaran, hapus data, password, dan OTP selalu kamu klik sendiri di slot terkait.',
    downloadLog: 'Log Unduhan', sessionsTitle: 'Sesi',
    sessionsDesc: 'Kelola tab warm di RAM dan cookie login per slot. Menutup tab RAM tidak menghapus cookie.',
    keepAlive: 'Mode jaga slot tetap hidup (webview yang pernah dibuka tetap dimuat di background)',
    keepAliveNote: 'Mematikan mode ini membuat slot yang ditinggalkan ditutup dari RAM. Cookie login tetap tersimpan di partisi slot.',
    settingsTitle: 'Pengaturan', appearance: 'Tampilan & Bahasa', theme: 'Tema', language: 'Bahasa',
    requireApproval: 'Wajib approval lokal sebelum broadcast/konten/talk dikirim',
    proxyDesc: 'Proxy HTTP/SOCKS milikmu sendiri, per slot atau satu untuk semua slot. Peringatan: operator proxy dapat melihat metadata lalu lintasmu. Password proxy tidak ditampilkan di log.',
    proxySave: 'Simpan & terapkan proxy', proxyClear: 'Hapus proxy target ini',
    vpnDesc: 'Aplikasi ini tidak menyediakan VPN dan tidak membundel Tor. Cek IP memakai sesi slot tersebut ke layanan publik api.ipify.org. Untuk VPN, pakai VPN Windows milikmu sendiri.',
    checkIp: 'Cek IP keluar slot ini', openVpn: 'Buka pengaturan VPN Windows',
    updateTitle: 'Update Aplikasi',
    updateDesc: 'Periksa rilis dari repositori GitHub yang kamu konfigurasi sendiri (format owner/nama-repo). Aplikasi tidak mengunduh atau menjalankan installer otomatis.',
    checkUpdate: 'Cek Update', aboutTitle: 'Tentang & Disclaimer',
    disclaimer: 'MiloDeck adalah aplikasi orisinal buatan Milo untuk Muhammad. Tidak berafiliasi dengan Meta, bukan aplikasi resmi Muse, dan bukan salinan Musenatix/FNATIX. Akun Muse disiapkan pengguna sendiri; risiko penggunaan banyak akun, proxy, dan otomasi pengiriman pesan ditanggung pengguna. Semua data lokal fitur tim/konten/skill/statistik disimpan di komputer ini.'
  },
  en: {
    brandSub: 'by Milo', navAccounts: 'Accounts', navBroadcast: 'Broadcast',
    navContent: 'Content Stock', navSkills: 'Skills', navSessions: 'Sessions', navSettings: 'Settings',
    sidebarNote: '10 slots · separate sessions', accountsTitle: 'Accounts',
    accountsDesc: 'Each slot opens muse.ai with its own cookies and login. Click a slot to open it.',
    back: '← Accounts', reload: 'Reload', checkToken: 'Check tokens', openBrowser: 'System browser',
    closeRam: 'Close RAM tab', fitScreen: 'Fit screen', broadcastDesc: 'Send one message sequentially to selected slots through the Muse composer. Use @SlotName to target only named slots.',
    roomFilter: 'Room filter', sendBroadcast: 'Send Broadcast',
    talkDesc: 'Local team room. Prompts are sent to selected Muse slots; replies successfully read from the slot page are shown as team messages. This is not an official integration and reply reading is best-effort.',
    rooms: 'Division Rooms', create: 'Create', roomSlots: 'Slots in active room', rename: 'Rename',
    delete: 'Delete room', createPoll: 'Create poll', pollSend: 'Send question to room slots',
    sendToTeam: 'Send to room slots', contentTitle: 'Content Stock',
    contentDesc: 'Local kanban board. All cards are stored on this computer.',
    addCard: 'Add card', cancel: 'Cancel', sendCardTo: 'Send card to slot',
    skillsTitle: 'Skill Library',
    skillsDesc: 'Your own local skill library (text). Import, preview, export, then transfer content to a selected Muse slot through the composer.',
    importFile: 'Import text file', saveSkill: 'Save skill', transferTo: 'Transfer to slot',
    monitorDesc: 'Usage is read from account page text (open Settings/Usage in the slot if numbers are not readable). Not an official API.',
    checkWarm: 'Check all warm slots', checkPermCards: 'Check Muse permission cards',
    statsTitle: 'Team Activity Statistics (local)', approvalTitle: 'Local Approval Centre',
    approvalDesc: 'Approval here is only for actions inside this app (broadcast/content/talk when enabled in Settings). This app never auto-clicks Approve on Muse permission cards — payments, data deletion, passwords, and OTP are always clicked by you in the relevant slot.',
    downloadLog: 'Download Log', sessionsTitle: 'Sessions',
    sessionsDesc: 'Manage warm RAM tabs and per-slot login cookies. Closing a RAM tab does not delete cookies.',
    keepAlive: 'Keep slots alive mode (opened webviews stay loaded in the background)',
    keepAliveNote: 'Turning this off closes slots you leave from RAM. Login cookies remain in the slot partition.',
    settingsTitle: 'Settings', appearance: 'Appearance & Language', theme: 'Theme', language: 'Language',
    requireApproval: 'Require local approval before broadcast/content/talk is sent',
    proxyDesc: 'Your own HTTP/SOCKS proxy, per slot or one for all slots. Warning: the proxy operator can see your traffic metadata. Proxy passwords are never shown in logs.',
    proxySave: 'Save & apply proxy', proxyClear: 'Remove proxy for this target',
    vpnDesc: 'This app does not provide a VPN and does not bundle Tor. IP check uses that slot session against the public api.ipify.org service. For VPN, use your own Windows VPN.',
    checkIp: 'Check this slot outgoing IP', openVpn: 'Open Windows VPN settings',
    updateTitle: 'App Update',
    updateDesc: 'Check releases from a GitHub repository you configure yourself (owner/repo format). The app does not download or run installers automatically.',
    checkUpdate: 'Check for Updates', aboutTitle: 'About & Disclaimer',
    disclaimer: 'MiloDeck is an original app built by Milo for Muhammad. Not affiliated with Meta, not an official Muse app, and not a copy of Musenatix/FNATIX. Muse accounts are prepared by the user; risks of multiple accounts, proxies, and message automation are borne by the user. All local team/content/skill/statistics data is stored on this computer.'
  }
};

function load(key, fallback) {
  try {
    const raw = localStorage.getItem('milodeck:' + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('milodeck:' + key, JSON.stringify(value)); } catch { /* abaikan */ }
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function isAllowedUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    return ALLOWED_HOSTS.some((h) => host === h || host.endsWith('.' + h));
  } catch { return false; }
}

const state = {
  names: load('names', ['Milo Leader', 'TIM-IDE', 'TIM-CERITA', 'TIM-VISUAL', 'TIM-ANIMASI', 'TIM-CAPTION', 'Cadangan 7', 'Cadangan 8', 'Cadangan 9', 'Cadangan 10']),
  keepAlivePerSlot: load('keepAlivePerSlot', Array(SLOT_COUNT).fill(true)),
  keepAliveGlobal: load('keepAliveGlobal', true),
  usage: load('usage', {}),
  avatars: load('avatars', {}),
  rooms: load('rooms', [
    { id: 'arena', name: 'Arena Para Dewa', slots: [2, 3, 4, 5, 6] },
    { id: 'piko', name: 'Piko (jeda)', slots: [2, 3, 4, 5, 6] },
    { id: 'umum', name: 'Umum', slots: [1, 2, 3] }
  ]),
  activeRoomId: load('activeRoomId', 'arena'),
  leader: load('leader', { project: 'arena', episode: 'EP001 Zeus vs Poseidon', template: 'brief', reports: {}, qc: {} }),
  talkMessages: load('talkMessages', []),
  polls: load('polls', []),
  cards: load('cards', []),
  skills: load('skills', []),
  approvals: load('approvals', []),
  stats: load('stats', { broadcast: 0, talk: 0, polls: 0, votes: 0, tokenChecks: 0, downloads: 0, perSlot: {} }),
  settings: load('settings', { theme: 'dark', lang: 'id', requireApproval: false, updateRepo: '' }),
  downloads: [],
  slotZoom: load('slotZoom', {}),
  activeSlot: null,
  editingCardId: null
};
const webviews = new Map(); // slot -> { el, ready:Promise, loading:boolean }
let roomMode = false; // Ruang Satu: semua akun tampil bersamaan
let toastTimer = null;

function slotName(slot) { return state.names[slot - 1] || `Akun ${slot}`; }
function activeRoom() { return state.rooms.find((r) => r.id === state.activeRoomId) || state.rooms[0]; }
function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 4200);
}
function bumpStat(kind, slot) {
  state.stats[kind] = (state.stats[kind] || 0) + 1;
  if (slot) {
    state.stats.perSlot[slot] = state.stats.perSlot[slot] || { broadcast: 0, talk: 0, tokenChecks: 0, downloads: 0 };
    if (kind in state.stats.perSlot[slot]) state.stats.perSlot[slot][kind] += 1;
  }
  save('stats', state.stats);
  renderStats();
}

// ---------- Navigasi halaman ----------
function showPage(page) {
  document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.getElementById('main').classList.toggle('slot-mode', page === 'slot');
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.page === page));
  if (page !== 'slot') {
    roomMode = false;
    const tb = document.getElementById('slotToolbar');
    if (tb) tb.classList.remove('room-mode');
    const rl = document.getElementById('roomLabels');
    if (rl) rl.innerHTML = '';
    // Meninggalkan slot: sembunyikan webview; destroy bila keep-alive mati.
    for (const [slot, entry] of [...webviews.entries()]) {
      entry.el.classList.add('hidden-view');
      if (!(state.keepAliveGlobal && state.keepAlivePerSlot[slot - 1])) destroyWebview(slot);
    }
    state.activeSlot = null;
  }
  renderAccounts(); renderSessions(); renderMonitor(); updateWarmSummary();
  if (page === 'leader') renderLeader();
  if (page === 'kantor') renderOffice();
}
document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.page === 'room') openRoom();
    else if (btn.dataset.page === 'wa') { showPage('wa'); ensureWaWebview(); renderWa(); }
    else showPage(btn.dataset.page);
  });
});

function slotStatus(slot) {
  const entry = webviews.get(slot);
  if (!entry) return { key: 'closed', label: state.settings.lang === 'en' ? 'Not opened' : 'Belum dibuka' };
  if (entry.loading) return { key: 'loading', label: state.settings.lang === 'en' ? 'Working…' : 'Bekerja…' };
  if (state.activeSlot === slot) return { key: 'active', label: state.settings.lang === 'en' ? 'Active' : 'Aktif' };
  return { key: 'warm', label: 'Warm' };
}
function updateWarmSummary() {
  const warm = [...webviews.keys()].length;
  document.getElementById('warmSummary').textContent =
    state.settings.lang === 'en' ? `${warm} warm tab(s) in RAM` : `${warm} tab warm di RAM`;
}
function avatarHtml(slot) {
  const url = state.avatars[slot];
  if (url && isAllowedUrl(url)) return `<div class="avatar"><img src="${esc(url)}" alt=""></div>`;
  return `<div class="avatar" style="background:${SLOT_COLORS[slot - 1]}">${esc(slotName(slot).trim().charAt(0).toUpperCase() || slot)}</div>`;
}
function usageLine(slot) {
  const u = state.usage[slot];
  if (!u) return `<div class="muted small">${state.settings.lang === 'en' ? 'Usage not checked yet' : 'Pemakaian belum dicek'}</div>`;
  const parts = [];
  if (u.percent != null) parts.push(`${u.percent}%`);
  if (u.extra) parts.push(`+${u.extra}`);
  if (u.reset) parts.push(`reset: ${u.reset}`);
  return `<div class="muted small">${esc(parts.join(' · ') || (state.settings.lang === 'en' ? 'Not readable' : 'Tidak terbaca'))}</div>`;
}

function renderAccounts() {
  const grid = document.getElementById('accountGrid');
  grid.innerHTML = '';
  for (let slot = 1; slot <= SLOT_COUNT; slot += 1) {
    const st = slotStatus(slot);
    const card = document.createElement('div');
    card.className = 'account-card';
    card.innerHTML = `
      <div class="account-top">${avatarHtml(slot)}
        <div class="grow"><strong>${esc(slotName(slot))}</strong>
          <div class="muted small">Slot ${slot} · persist:milodeck-acc${slot}</div>
        </div>
        <span class="dot ${st.key}" title="${esc(st.label)}"></span>
      </div>
      <div style="margin:12px 0">${usageLine(slot)}
        ${state.usage[slot] && state.usage[slot].percent != null
          ? `<div class="progress"><div style="width:${Math.min(100, state.usage[slot].percent)}%"></div></div>` : ''}
      </div>
      <div class="row">
        <button class="btn primary small" data-act="open">${state.settings.lang === 'en' ? 'Open' : 'Buka'}</button>
        <button class="btn small" data-act="rename">${state.settings.lang === 'en' ? 'Rename' : 'Ganti nama'}</button>
        <span class="badge">${esc(st.label)}</span>
      </div>`;
    card.addEventListener('click', (e) => {
      const act = e.target.closest('button')?.dataset.act;
      if (act === 'rename') {
        e.stopPropagation();
        const name = prompt(state.settings.lang === 'en' ? 'New slot name:' : 'Nama slot baru:', slotName(slot));
        if (name && name.trim()) {
          state.names[slot - 1] = name.trim().slice(0, 40);
          save('names', state.names);
          renderAllPickers(); renderAccounts(); renderSessions(); renderMonitor(); renderRooms();
        }
        return;
      }
      openSlot(slot);
    });
    grid.appendChild(card);
  }
}

// ---------- Webview per slot ----------
// ---------- Ukuran & zoom webview ----------
// Electron webview rewel soal ukuran persen/flex: guest bisa terlanjur
// mendapat viewport kecil/salah bila dibuat saat container display:none.
// Karena itu halaman slot diaktifkan dan diukur DULU, lalu ukuran guest
// disinkronkan eksplisit dalam px mengikuti host.
function hostSize() {
  const host = document.getElementById('webviewHost');
  return { host, width: host.clientWidth, height: host.clientHeight };
}
function syncWebviewSizes() {
  const { width, height } = hostSize();
  if (!width || !height) return false; // host tersembunyi: pertahankan ukuran terakhir
  if (roomMode) {
    const { cols, rows } = roomLayoutDims();
    const gap = 6; const labelH = 30;
    const cellW = Math.floor((width - gap * (cols + 1)) / cols);
    const cellH = Math.floor((height - gap * (rows + 1)) / rows);
    ROOM_SLOTS.forEach((slot, i) => {
      const entry = webviews.get(slot);
      if (!entry) return;
      const col = i % cols; const row = Math.floor(i / cols);
      entry.el.style.left = (gap + col * (cellW + gap)) + 'px';
      entry.el.style.top = (gap + row * (cellH + gap) + labelH) + 'px';
      entry.el.style.right = 'auto';
      entry.el.style.bottom = 'auto';
      entry.el.style.width = cellW + 'px';
      entry.el.style.height = Math.max(80, cellH - labelH) + 'px';
      if (entry.domReady) { try { entry.el.setZoomFactor(0.7); } catch { /* belum siap */ } }
    });
    renderRoomLabels();
    return true;
  }
  for (const entry of webviews.values()) {
    entry.el.style.left = '0px';
    entry.el.style.top = '0px';
    entry.el.style.right = '';
    entry.el.style.bottom = '';
    entry.el.style.width = width + 'px';
    entry.el.style.height = height + 'px';
  }
  return true;
}
let syncQueued = false;
function queueSyncWebviewSizes() {
  if (syncQueued) return;
  syncQueued = true;
  requestAnimationFrame(() => {
    syncQueued = false;
    syncWebviewSizes();
  });
}
window.addEventListener('resize', queueSyncWebviewSizes);
if (window.ResizeObserver) {
  new ResizeObserver(queueSyncWebviewSizes).observe(document.getElementById('webviewHost'));
}

function clampZoom(factor) {
  return Math.min(2, Math.max(0.5, Math.round(factor * 100) / 100));
}
function slotZoomFactor(slot) {
  const saved = Number(state.slotZoom[slot]);
  return Number.isFinite(saved) && saved > 0 ? clampZoom(saved) : 1;
}
function applySlotZoom(slot) {
  const entry = webviews.get(slot);
  const factor = slotZoomFactor(slot);
  if (entry && entry.domReady) {
    try { entry.el.setZoomFactor(factor); } catch { /* guest belum siap */ }
  }
  if (state.activeSlot === slot) {
    document.getElementById('zoomReset').textContent = Math.round(factor * 100) + '%';
  }
  return factor;
}
function setSlotZoom(slot, factor) {
  state.slotZoom[slot] = clampZoom(factor);
  save('slotZoom', state.slotZoom);
  return applySlotZoom(slot);
}

function ensureWebview(slot) {
  if (webviews.has(slot)) return webviews.get(slot);
  const el = document.createElement('webview');
  el.setAttribute('partition', `persist:milodeck-acc${slot}`);
  el.setAttribute('allowpopups', '');
  el.setAttribute('useragent', DESKTOP_UA);
  el.className = 'hidden-view';
  // Ukuran awal eksplisit bila host sudah terukur (halaman slot aktif).
  const { width, height } = hostSize();
  if (width && height) {
    el.style.width = width + 'px';
    el.style.height = height + 'px';
  }
  const entry = { el, loading: true, domReady: false, ready: null };
  entry.ready = new Promise((resolve) => {
    const done = () => resolve(entry);
    el.addEventListener('dom-ready', done, { once: true });
    setTimeout(done, 20000); // jangan menggantung selamanya
  });
  el.addEventListener('did-start-loading', () => { entry.loading = true; entry.loadingSince = Date.now(); renderAccounts(); updateSlotToolbar(); });
  el.addEventListener('did-stop-loading', () => { entry.loading = false; renderAccounts(); updateSlotToolbar(); });
  el.addEventListener('did-fail-load', (e) => {
    entry.loading = false;
    if (e.errorCode !== -3) toast(`${slotName(slot)}: gagal memuat (${e.errorDescription || e.errorCode})`);
  });
  // Popup dari halaman slot: domain diizinkan dimuat di slot yang sama agar
  // cookie partisi tidak hilang; domain lain dibuka di browser sistem.
  el.addEventListener('new-window', (e) => {
    e.preventDefault();
    if (isAllowedUrl(e.url)) el.loadURL(e.url);
    else if (/^https?:\/\//i.test(e.url)) window.api.openExternal(e.url);
  });
  el.addEventListener('will-navigate', (e) => {
    if (!isAllowedUrl(e.url) && /^https?:\/\//i.test(e.url)) {
      e.preventDefault();
      window.api.openExternal(e.url);
    }
  });
  el.addEventListener('dom-ready', () => {
    entry.domReady = true;
    // Terapkan zoom tersimpan per slot (default 100%, sekaligus mereset zoom
    // lama yang mungkin terbawa partisi) dan paksa guest mengikuti host.
    applySlotZoom(slot);
    syncWebviewSizes();
    queueSyncWebviewSizes();
    // Upload file memakai pemilih file bawaan webview; izinkan memilih banyak
    // file pada input file yang dibuat halaman (perbaikan kecil, aman).
    el.executeJavaScript(`(() => {
      if (window.__milodeckMultiFile) return;
      window.__milodeckMultiFile = true;
      const fix = () => document.querySelectorAll('input[type="file"]').forEach((i) => { i.multiple = true; });
      fix();
      new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
    })()`).catch(() => {});
  });
  el.addEventListener('did-finish-load', () => {
    applySlotZoom(slot);
    queueSyncWebviewSizes();
  });
  document.getElementById('webviewHost').appendChild(el);
  webviews.set(slot, entry);
  el.src = MUSE_HOME;
  updateWarmSummary();
  return entry;
}
function destroyWebview(slot, force) {
  if (!force && slot >= 1 && slot <= 6) {
    toast(slotName(slot) + ' dijaga tetap aktif untuk Ruang Satu/broadcast. Tutup MiloDeck bila ingin menghentikannya.');
    return;
  }
  const entry = webviews.get(slot);
  if (!entry) return;
  entry.el.remove();
  webviews.delete(slot);
  if (state.activeSlot === slot) state.activeSlot = null;
  updateWarmSummary();
}
function openSlot(slot) {
  roomMode = false;
  const tb0 = document.getElementById('slotToolbar');
  if (tb0) tb0.classList.remove('room-mode');
  const rl0 = document.getElementById('roomLabels');
  if (rl0) rl0.innerHTML = '';
  // 1) Aktifkan halaman slot dan paksa layout terukur SEBELUM webview
  //    dibuat/ditampilkan, agar guest tidak lahir dengan viewport salah.
  document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
  document.getElementById('page-slot').classList.add('active');
  document.getElementById('main').classList.add('slot-mode');
  void document.getElementById('webviewHost').offsetHeight; // paksa reflow
  // 2) Baru buat/tampilkan webview slot ini; slot warm lain tetap tersembunyi
  //    tetapi ukurannya ikut disinkronkan agar viewport-nya tetap benar.
  const entry = ensureWebview(slot);
  state.activeSlot = slot;
  for (const [s, e] of webviews.entries()) e.el.classList.toggle('hidden-view', s !== slot);
  syncWebviewSizes();
  queueSyncWebviewSizes();
  setTimeout(syncWebviewSizes, 60);
  setTimeout(syncWebviewSizes, 300);
  applySlotZoom(slot);
  updateSlotToolbar();
  renderAccounts(); renderSessions();
  return entry;
}
function updateSlotToolbar() {
  if (roomMode) {
    document.getElementById('slotTitle').textContent = 'Ruang Satu — semua akun';
    document.getElementById('slotStatus').textContent = 'Akun 1-6 bersamaan';
    document.getElementById('roomToggle').textContent = 'Keluar ruangan';
    return;
  }
  const rt = document.getElementById('roomToggle');
  if (rt) rt.textContent = 'Ruang Satu';
  if (!state.activeSlot) return;
  document.getElementById('slotTitle').textContent = slotName(state.activeSlot);
  document.getElementById('slotStatus').textContent = slotStatus(state.activeSlot).label;
  document.getElementById('zoomReset').textContent = Math.round(slotZoomFactor(state.activeSlot) * 100) + '%';
}
document.getElementById('slotBack').addEventListener('click', () => { if (roomMode) exitRoom(); else showPage('accounts'); });
document.getElementById('navBack').addEventListener('click', () => {
  const e = webviews.get(state.activeSlot); if (e && e.el.canGoBack()) e.el.goBack();
});
document.getElementById('navForward').addEventListener('click', () => {
  const e = webviews.get(state.activeSlot); if (e && e.el.canGoForward()) e.el.goForward();
});
document.getElementById('navReload').addEventListener('click', () => {
  const e = webviews.get(state.activeSlot); if (e) e.el.reload();
});
document.getElementById('navHome').addEventListener('click', () => {
  const e = webviews.get(state.activeSlot); if (e) e.el.loadURL(MUSE_HOME);
});
document.getElementById('slotExternal').addEventListener('click', () => {
  const e = webviews.get(state.activeSlot);
  window.api.openExternal(e ? e.el.getURL() : MUSE_HOME);
});
document.getElementById('slotCloseRam').addEventListener('click', () => {
  if (state.activeSlot) { destroyWebview(state.activeSlot); showPage('accounts'); }
});
document.getElementById('slotCheckToken').addEventListener('click', async () => {
  if (state.activeSlot) toast(await checkToken(state.activeSlot));
});
document.getElementById('zoomOut').addEventListener('click', () => {
  if (state.activeSlot) setSlotZoom(state.activeSlot, slotZoomFactor(state.activeSlot) - 0.1);
});
document.getElementById('zoomIn').addEventListener('click', () => {
  if (state.activeSlot) setSlotZoom(state.activeSlot, slotZoomFactor(state.activeSlot) + 0.1);
});
document.getElementById('zoomReset').addEventListener('click', () => {
  if (state.activeSlot) setSlotZoom(state.activeSlot, 1);
});
document.getElementById('fitScreen').addEventListener('click', () => {
  if (!state.activeSlot) return;
  syncWebviewSizes();
  const { width, height } = hostSize();
  // Target layout desktop ±1280x900: perkecil hanya bila host lebih kecil,
  // dibulatkan ke kelipatan 5% dan tidak di bawah 67%.
  let factor = Math.min(1, width / 1280, height / 900);
  factor = Math.max(0.67, Math.round(factor / 0.05) * 0.05);
  setSlotZoom(state.activeSlot, factor);
  const entry = webviews.get(state.activeSlot);
  if (entry && entry.domReady) {
    // Hanya menggulir ke atas agar kolom login terlihat; tidak menyentuh form.
    entry.el.executeJavaScript('window.scrollTo(0, 0)').catch(() => {});
  }
});

// ---------- Kirim pesan ke composer Muse (script tulisan sendiri) ----------
function buildSendScript(message) {
  return `(async () => {
    const msg = ${JSON.stringify(message)};
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const visible = (el) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const st = getComputedStyle(el);
      return r.width > 40 && r.height > 14 && st.display !== 'none' && st.visibility !== 'hidden';
    };
    const selectors = [
      'textarea[data-testid*="composer" i]',
      'textarea[placeholder*="pesan" i]',
      'textarea[placeholder*="message" i]',
      'textarea[placeholder*="tanya" i]',
      'textarea[placeholder*="ask" i]',
      'div[contenteditable="true"][data-testid*="composer" i]',
      'div[contenteditable="true"]',
      'textarea'
    ];
    let box = null;
    for (let attempt = 0; attempt < 20 && !box; attempt++) {
      for (const sel of selectors) {
        const found = [...document.querySelectorAll(sel)].find(visible);
        if (found) { box = found; break; }
      }
      if (!box) await sleep(500);
    }
    if (!box) return { ok: false, error: 'Kotak pesan tidak ditemukan (belum login / halaman belum siap)' };
    box.focus();
    if (box.tagName === 'TEXTAREA' || box.tagName === 'INPUT') {
      const proto = box.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
      setter.call(box, msg);
      box.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: msg }));
      box.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      document.execCommand('selectAll', false, null);
      if (!document.execCommand('insertText', false, msg)) {
        box.textContent = msg;
        box.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: msg }));
      }
    }
    await sleep(450);
    const sendSelectors = [
      'button[data-testid*="send" i]',
      'button[aria-label*="send" i]',
      'button[aria-label*="kirim" i]',
      'button[type="submit"]'
    ];
    const composerEmpty = () => {
      const v = (box.value !== undefined ? box.value : box.innerText || '').trim();
      return v.length === 0;
    };
    for (const sel of sendSelectors) {
      const btn = [...document.querySelectorAll(sel)].find((b) => visible(b) && !b.disabled);
      if (btn) {
        btn.click();
        await sleep(700);
        if (composerEmpty()) return { ok: true, method: 'tombol kirim' };
        break;
      }
    }
    for (const type of ['keydown', 'keypress', 'keyup']) {
      box.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
    }
    await sleep(700);
    if (composerEmpty()) return { ok: true, method: 'Enter' };
    return { ok: false, error: 'Pesan belum terkirim (kotak pesan masih berisi). Coba buka slotnya lalu kirim manual.' };
  })()`;
}

async function sendToSlot(slot, message) {
  const entry = ensureWebview(slot);
  await entry.ready;
  // Beri halaman waktu menyelesaikan render composer setelah dom-ready.
  await new Promise((r) => setTimeout(r, 800));
  try {
    const result = await Promise.race([
      entry.el.executeJavaScript(buildSendScript(message), true),
      new Promise((resolve) => setTimeout(() => resolve({ ok: false, error: 'Timeout 45 detik menunggu slot' }), 45000))
    ]);
    return result && typeof result === 'object' ? result : { ok: false, error: 'Respons script kosong' };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

// Mention @NamaSlot mengarahkan pesan hanya ke slot yang disebut.
function parseMentions(text) {
  const found = [];
  const lower = ' ' + text.toLowerCase() + ' ';
  for (let slot = 1; slot <= SLOT_COUNT; slot += 1) {
    const name = slotName(slot).trim().toLowerCase();
    const compact = name.replace(/\s+/g, '');
    if (lower.includes('@' + name) || lower.includes('@' + compact) || lower.includes('@akun' + slot) || lower.includes('@slot' + slot)) {
      found.push(slot);
    }
  }
  return [...new Set(found)];
}
function stripMentions(text) {
  let out = text;
  for (let slot = 1; slot <= SLOT_COUNT; slot += 1) {
    const names = [slotName(slot), slotName(slot).replace(/\s+/g, ''), 'Akun' + slot, 'Slot' + slot];
    for (const n of names) {
      out = out.replace(new RegExp('@' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), '');
    }
  }
  return out.replace(/[ \t]{2,}/g, ' ').trim();
}

// Approval lokal: bila diaktifkan, aksi masuk antrean dulu.
function maybeQueueApproval(kind, payload, execute) {
  if (!state.settings.requireApproval) return execute();
  const item = { id: uid(), kind, payload, status: 'pending', time: new Date().toISOString() };
  state.approvals.unshift(item);
  save('approvals', state.approvals);
  renderApprovals();
  toast('Menunggu approval lokal di halaman Monitor.');
  return Promise.resolve([{ slot: null, ok: false, error: 'Menunggu approval lokal' }]);
}

async function runBroadcast(slots, message, kind) {
  const results = await Promise.all(slots.map(async (slot) => {
    const res = await sendToSlot(slot, message);
    if (res.ok) bumpStat(kind === 'talk' ? 'talk' : 'broadcast', slot);
    return { slot, ...res };
  }));
  return results;
}

// ---------- Monitor token (parse teks halaman, bukan API resmi) ----------
function parseUsageText(text) {
  const clean = String(text || '').replace(/\u00a0/g, ' ');
  let percent = null;
  const percentPatterns = [
    /(\d{1,3}(?:[.,]\d+)?)\s*%\s*(?:of|dari)?[^\n]{0,50}(?:weekly|mingguan|limit|batas)/i,
    /(?:weekly|mingguan|limit|batas|usage|penggunaan|pemakaian)[^\n%]{0,60}?(\d{1,3}(?:[.,]\d+)?)\s*%/i,
    /(\d{1,3}(?:[.,]\d+)?)\s*%\s*(?:used|terpakai|digunakan)/i
  ];
  for (const re of percentPatterns) {
    const m = clean.match(re);
    if (m) { percent = Math.min(100, parseFloat(m[1].replace(',', '.'))); break; }
  }
  let extra = null;
  const extraPatterns = [
    /(?:extra|additional|bonus|tambahan|ekstra|cadangan)[^\d\n]{0,40}?([\d][\d.,]*\s*(?:B|M|K|miliar|juta|ribu)?)/i,
    /([\d][\d.,]*\s*(?:B|M|K|miliar|juta|ribu)?)\s*(?:tokens?\s+left|token\s+tersisa|tokens?\s+remaining)/i,
    /(?:sisa\s+token|token\s+tersisa|tokens?\s+left)[^\d\n]{0,20}?([\d][\d.,]*\s*(?:B|M|K|miliar|juta|ribu)?)/i
  ];
  for (const re of extraPatterns) {
    const m = clean.match(re);
    if (m) { extra = m[1].trim(); break; }
  }
  let reset = null;
  const resetMatch = clean.match(/(?:weekly limit resets?(?:\s+on|\s+at)?|batas mingguan (?:direset|reset)(?:\s+pada)?|resets?\s+on|direset\s+pada)\s*[:\-]?\s*([^\n]{4,60})/i);
  if (resetMatch) reset = resetMatch[1].trim();
  return { percent, extra, reset };
}

async function checkToken(slot) {
  const entry = ensureWebview(slot);
  await entry.ready;
  bumpStat('tokenChecks', slot);
  try {
    const snapshot = await entry.el.executeJavaScript(`(() => {
      let avatar = null;
      const imgs = [...document.querySelectorAll('img')];
      for (const img of imgs) {
        const src = img.currentSrc || img.src || '';
        const hint = ((img.alt || '') + ' ' + src).toLowerCase();
        const r = img.getBoundingClientRect();
        if (/avatar|profile|profil/.test(hint) && /^https:\\/\\//.test(src) && r.width >= 16 && r.width <= 140) { avatar = src; break; }
      }
      return { text: document.body ? document.body.innerText : '', avatar };
    })()`, true);
    const parsed = parseUsageText(snapshot.text);
    state.usage[slot] = { ...parsed, checkedAt: new Date().toISOString() };
    if (snapshot.avatar && isAllowedUrl(snapshot.avatar)) state.avatars[slot] = snapshot.avatar;
    save('usage', state.usage); save('avatars', state.avatars);
    renderAccounts(); renderMonitor();
    if (parsed.percent == null && !parsed.extra) {
      return `${slotName(slot)}: angka tidak terbaca. Buka slot lalu buka Settings/Usage di Muse, kemudian cek lagi.`;
    }
    return `${slotName(slot)}: ${parsed.percent != null ? parsed.percent + '%' : ''}${parsed.extra ? ' · ekstra ' + parsed.extra : ''}${parsed.reset ? ' · reset ' + parsed.reset : ''}`;
  } catch (err) {
    return `${slotName(slot)}: gagal membaca halaman (${err.message || err})`;
  }
}

// ---------- Picker slot ----------
function slotPickerHtml(containerId, selected, namePrefix) {
  const box = document.getElementById(containerId);
  box.innerHTML = '';
  for (let slot = 1; slot <= SLOT_COUNT; slot += 1) {
    const label = document.createElement('label');
    label.innerHTML = `<input type="checkbox" name="${namePrefix}" value="${slot}" ${selected.includes(slot) ? 'checked' : ''}> ${esc(slotName(slot))}`;
    box.appendChild(label);
  }
}
function pickedSlots(namePrefix) {
  return [...document.querySelectorAll(`input[name="${namePrefix}"]:checked`)].map((i) => Number(i.value));
}
function fillSlotSelect(id) {
  const sel = document.getElementById(id);
  const current = sel.value;
  sel.innerHTML = '';
  for (let slot = 1; slot <= SLOT_COUNT; slot += 1) {
    const opt = document.createElement('option');
    opt.value = slot; opt.textContent = slotName(slot);
    sel.appendChild(opt);
  }
  if (current) sel.value = current;
}
function renderAllPickers() {
  const room = activeRoom();
  slotPickerHtml('broadcastSlots', room ? room.slots : [1], 'broadcastSlot');
  slotPickerHtml('roomSlots', room ? room.slots : [], 'roomSlot');
  fillSlotSelect('cardTargetSlot'); fillSlotSelect('skillTargetSlot'); fillSlotSelect('ipSlot');
  const proxyScope = document.getElementById('proxyScope');
  const cur = proxyScope.value;
  proxyScope.innerHTML = '<option value="all">Semua akun</option>' +
    Array.from({ length: SLOT_COUNT }, (_, i) => `<option value="${i + 1}">${esc(slotName(i + 1))}</option>`).join('');
  proxyScope.value = cur || 'all';
  const broadcastRoom = document.getElementById('broadcastRoom');
  broadcastRoom.innerHTML = '<option value="">Semua slot</option>' +
    state.rooms.map((r) => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('');
}

// ---------- Broadcast ----------
document.getElementById('broadcastRoom').addEventListener('change', (e) => {
  const room = state.rooms.find((r) => r.id === e.target.value);
  slotPickerHtml('broadcastSlots', room ? room.slots : Array.from({ length: SLOT_COUNT }, (_, i) => i + 1), 'broadcastSlot');
});
document.getElementById('broadcastSend').addEventListener('click', async () => {
  const raw = document.getElementById('broadcastText').value.trim();
  if (!raw) return toast('Tulis pesan broadcast dulu.');
  const mentioned = parseMentions(raw);
  const slots = mentioned.length ? mentioned : pickedSlots('broadcastSlot');
  if (!slots.length) return toast('Pilih minimal satu slot.');
  const message = mentioned.length ? stripMentions(raw) : raw;
  const btn = document.getElementById('broadcastSend');
  const progress = document.getElementById('broadcastProgress');
  const list = document.getElementById('broadcastResults');
  const execute = async () => {
    btn.disabled = true; list.innerHTML = '';
    const results = [];
    for (const slot of slots) {
      progress.textContent = `Mengirim ke ${slotName(slot)}…`;
      const res = await sendToSlot(slot, message);
      results.push({ slot, ...res });
      if (res.ok) bumpStat('broadcast', slot);
      const li = document.createElement('li');
      li.textContent = `${slotName(slot)}: ${res.ok ? 'terkirim (' + (res.method || 'ok') + ')' : 'gagal — ' + (res.error || 'tidak diketahui')}`;
      list.appendChild(li);
    }
    progress.textContent = 'Selesai.';
    btn.disabled = false;
    return results;
  };
  await maybeQueueApproval('broadcast', { slots, message }, execute);
});

// ---------- Ruangan divisi & Muse Talk ----------
function renderRooms() {
  const list = document.getElementById('roomList');
  list.innerHTML = '';
  for (const room of state.rooms) {
    const div = document.createElement('div');
    div.className = 'room-item' + (room.id === state.activeRoomId ? ' active' : '');
    div.innerHTML = `<span>${esc(room.name)}</span><span class="badge">${room.slots.length} slot</span>`;
    div.addEventListener('click', () => {
      state.activeRoomId = room.id;
      save('activeRoomId', state.activeRoomId);
      renderRooms(); renderAllPickers(); renderTalk(); renderPolls();
    });
    list.appendChild(div);
  }
  const room = activeRoom();
  document.getElementById('talkRoomTitle').textContent = room ? room.name : '';
}
document.getElementById('roomCreate').addEventListener('click', () => {
  const name = document.getElementById('roomName').value.trim();
  if (!name) return toast('Isi nama ruangan.');
  const room = { id: uid(), name: name.slice(0, 50), slots: [1] };
  state.rooms.push(room);
  state.activeRoomId = room.id;
  save('rooms', state.rooms); save('activeRoomId', state.activeRoomId);
  document.getElementById('roomName').value = '';
  renderRooms(); renderAllPickers(); renderTalk(); renderPolls();
});
document.getElementById('roomRename').addEventListener('click', () => {
  const room = activeRoom(); if (!room) return;
  const name = prompt('Nama ruangan baru:', room.name);
  if (name && name.trim()) {
    room.name = name.trim().slice(0, 50);
    save('rooms', state.rooms);
    renderRooms(); renderAllPickers();
  }
});
document.getElementById('roomDelete').addEventListener('click', () => {
  if (state.rooms.length <= 1) return toast('Minimal satu ruangan harus ada.');
  const room = activeRoom();
  if (!confirm(`Hapus ruangan "${room.name}"? Pesan tim ruangan ini juga dihapus dari penyimpanan lokal.`)) return;
  state.rooms = state.rooms.filter((r) => r.id !== room.id);
  state.talkMessages = state.talkMessages.filter((m) => m.roomId !== room.id);
  state.polls = state.polls.filter((p) => p.roomId !== room.id);
  state.activeRoomId = state.rooms[0].id;
  save('rooms', state.rooms); save('talkMessages', state.talkMessages); save('polls', state.polls);
  save('activeRoomId', state.activeRoomId);
  renderRooms(); renderAllPickers(); renderTalk(); renderPolls();
});
document.getElementById('roomSlots').addEventListener('change', () => {
  const room = activeRoom(); if (!room) return;
  room.slots = pickedSlots('roomSlot');
  save('rooms', state.rooms);
  renderRooms();
});

function renderTalk() {
  const box = document.getElementById('talkMessages');
  const room = activeRoom();
  box.innerHTML = '';
  const messages = state.talkMessages.filter((m) => room && m.roomId === room.id).slice(-100);
  if (!messages.length) {
    box.innerHTML = '<div class="muted">Belum ada pesan di ruangan ini.</div>';
    return;
  }
  for (const m of messages) {
    const div = document.createElement('div');
    div.className = 'msg' + (m.from === 'me' ? ' me' : '');
    div.innerHTML = `<div class="who">${esc(m.who)} · ${esc(new Date(m.time).toLocaleTimeString())}</div>${esc(m.text)}`;
    if (m.slot) {
      const btn = document.createElement('button');
      btn.className = 'btn small ghost'; btn.textContent = 'Buka slot';
      btn.addEventListener('click', () => openSlot(m.slot));
      div.appendChild(document.createElement('br')); div.appendChild(btn);
    }
    box.appendChild(div);
  }
  box.scrollTop = box.scrollHeight;
}
function addTalkMessage(roomId, from, who, text, slot) {
  state.talkMessages.push({ id: uid(), roomId, from, who, text, slot: slot || null, time: new Date().toISOString() });
  state.talkMessages = state.talkMessages.slice(-500);
  save('talkMessages', state.talkMessages);
  renderTalk();
}

// Membaca balasan dari halaman slot: best-effort dengan membandingkan teks
// halaman sebelum dan sesudah kirim. Tidak dijamin lengkap/tepat.
async function pageText(slot) {
  const entry = ensureWebview(slot);
  await entry.ready;
  try {
    return await entry.el.executeJavaScript('document.body ? (document.body.innerText || document.body.textContent || "") : ""', true);
  } catch { return ''; }
}
async function captureReply(slot, beforeText, sentMessage) {
  const deadline = Date.now() + 25000;
  let last = '';
  let stableCount = 0;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 2500));
    const now = await pageText(slot);
    if (now && now !== beforeText) {
      let diff = now.startsWith(beforeText.slice(0, 500)) ? now.slice(Math.max(0, beforeText.length - 200)) : now.slice(-3000);
      diff = diff.replace(sentMessage, '').trim();
      if (diff && diff === last) {
        stableCount += 1;
        if (stableCount >= 2 && diff.length > 20) return diff.slice(-2500);
      } else {
        stableCount = 0; last = diff;
      }
    }
  }
  return last && last.length > 20 ? last.slice(-2500) : null;
}

document.getElementById('talkSend').addEventListener('click', async () => {
  const raw = document.getElementById('talkText').value.trim();
  const room = activeRoom();
  if (!raw || !room) return toast('Tulis prompt tim dulu.');
  const mentioned = parseMentions(raw);
  const slots = mentioned.length ? mentioned : room.slots;
  if (!slots.length) return toast('Ruangan ini belum punya slot. Pilih slot di panel ruangan.');
  const message = mentioned.length ? stripMentions(raw) : raw;
  const btn = document.getElementById('talkSend');
  const progress = document.getElementById('talkProgress');
  const execute = async () => {
    btn.disabled = true;
    addTalkMessage(room.id, 'me', 'Kamu', raw, null);
    for (const slot of slots) {
      progress.textContent = `Mengirim ke ${slotName(slot)}…`;
      const before = await pageText(slot);
      const res = await sendToSlot(slot, message);
      if (!res.ok) {
        addTalkMessage(room.id, 'system', slotName(slot), `Gagal terkirim: ${res.error || 'tidak diketahui'}`, slot);
        continue;
      }
      bumpStat('talk', slot);
      addTalkMessage(room.id, 'system', slotName(slot), 'Terkirim. Menunggu balasan yang bisa dibaca dari halaman…', slot);
      progress.textContent = `Menunggu balasan ${slotName(slot)} (maks ±25 detik)…`;
      const reply = await captureReply(slot, before, message);
      if (reply) {
        addTalkMessage(room.id, 'slot', slotName(slot), reply + '\n\n[Terbaca dari halaman slot — mungkin belum lengkap]', slot);
      } else {
        addTalkMessage(room.id, 'system', slotName(slot), 'Balasan belum berhasil dibaca otomatis. Buka slot untuk melihat jawaban Muse.', slot);
      }
    }
    progress.textContent = 'Selesai.';
    btn.disabled = false;
    document.getElementById('talkText').value = '';
  };
  await maybeQueueApproval('talk', { roomId: room.id, slots, message, raw }, execute);
});

// ---------- Polling lokal ----------
function renderPolls() {
  const box = document.getElementById('pollList');
  const room = activeRoom();
  box.innerHTML = '';
  const polls = state.polls.filter((p) => room && p.roomId === room.id);
  if (!polls.length) { box.innerHTML = '<div class="muted small">Belum ada polling di ruangan ini.</div>'; return; }
  for (const poll of polls.slice().reverse()) {
    const total = poll.options.reduce((a, o) => a + o.votes, 0);
    const div = document.createElement('div');
    div.className = 'poll';
    div.innerHTML = `<strong>${esc(poll.question)}</strong> <span class="badge">${total} suara${poll.closed ? ' · ditutup' : ''}</span>`;
    poll.options.forEach((opt, idx) => {
      const pct = total ? Math.round((opt.votes / total) * 100) : 0;
      const row = document.createElement('div');
      row.innerHTML = `<div class="row"><span class="grow">${esc(opt.text)} — ${opt.votes} (${pct}%)</span></div>
        <div class="progress"><div style="width:${pct}%"></div></div>`;
      if (!poll.closed) {
        const vote = document.createElement('button');
        vote.className = 'btn small'; vote.textContent = 'Vote';
        vote.addEventListener('click', () => {
          opt.votes += 1; bumpStat('votes');
          save('polls', state.polls); renderPolls();
        });
        row.querySelector('.row').appendChild(vote);
      }
      div.appendChild(row);
    });
    const actions = document.createElement('div');
    actions.className = 'row';
    if (!poll.closed) {
      const close = document.createElement('button');
      close.className = 'btn small ghost'; close.textContent = 'Tutup polling';
      close.addEventListener('click', () => { poll.closed = true; save('polls', state.polls); renderPolls(); });
      actions.appendChild(close);
    }
    const del = document.createElement('button');
    del.className = 'btn small danger'; del.textContent = 'Hapus';
    del.addEventListener('click', () => {
      state.polls = state.polls.filter((p) => p.id !== poll.id);
      save('polls', state.polls); renderPolls();
    });
    actions.appendChild(del);
    div.appendChild(actions);
    box.appendChild(div);
  }
}
document.getElementById('pollCreate').addEventListener('click', async () => {
  const room = activeRoom();
  const question = document.getElementById('pollQuestion').value.trim();
  const options = document.getElementById('pollOptions').value.split('\n').map((s) => s.trim()).filter(Boolean);
  if (!room || !question || options.length < 2) return toast('Isi pertanyaan dan minimal 2 opsi polling.');
  const poll = { id: uid(), roomId: room.id, question, options: options.map((text) => ({ text, votes: 0 })), closed: false, time: new Date().toISOString() };
  state.polls.push(poll);
  bumpStat('polls');
  save('polls', state.polls);
  renderPolls();
  document.getElementById('pollQuestion').value = '';
  document.getElementById('pollOptions').value = '';
  if (document.getElementById('pollSendToSlots').checked && room.slots.length) {
    const text = `Polling tim: ${question}\n` + options.map((o, i) => `${i + 1}. ${o}`).join('\n') + '\nBalas dengan nomor pilihanmu dan alasan singkat.';
    await runBroadcast(room.slots, text, 'talk');
    toast('Pertanyaan polling dikirim ke slot ruangan.');
  }
});

// ---------- Stok Konten (kanban lokal) ----------
const COLUMNS = [
  { id: 'idea', label: 'Ide' },
  { id: 'draft', label: 'Draf' },
  { id: 'approval', label: 'Menunggu Approval' },
  { id: 'ready', label: 'Siap Tayang / Tayang' }
];
function renderKanban() {
  const board = document.getElementById('kanban');
  board.innerHTML = '';
  for (const col of COLUMNS) {
    const div = document.createElement('div');
    div.className = 'kanban-col';
    div.innerHTML = `<h2>${esc(col.label)}</h2>`;
    const cards = state.cards.filter((c) => c.column === col.id);
    if (!cards.length) div.innerHTML += '<div class="muted small">Kosong</div>';
    for (const card of cards) {
      const el = document.createElement('div');
      el.className = 'kanban-card';
      el.innerHTML = `<strong>${esc(card.title)}</strong><p>${esc(card.body)}</p>`;
      const row = document.createElement('div');
      row.className = 'row wrap';
      const mk = (label, fn, cls) => {
        const b = document.createElement('button');
        b.className = 'btn small ' + (cls || ''); b.textContent = label;
        b.addEventListener('click', fn); row.appendChild(b);
      };
      const idx = COLUMNS.findIndex((c) => c.id === col.id);
      if (idx > 0) mk('←', () => { card.column = COLUMNS[idx - 1].id; save('cards', state.cards); renderKanban(); });
      if (idx < COLUMNS.length - 1) mk('→', () => { card.column = COLUMNS[idx + 1].id; save('cards', state.cards); renderKanban(); });
      mk('Edit', () => {
        state.editingCardId = card.id;
        document.getElementById('cardTitle').value = card.title;
        document.getElementById('cardBody').value = card.body;
        document.getElementById('cardColumn').value = card.column;
        document.getElementById('cardSave').textContent = 'Simpan perubahan';
        document.getElementById('cardCancelEdit').classList.remove('hidden');
      });
      mk('Kirim ke slot', async () => {
        const slot = Number(document.getElementById('cardTargetSlot').value);
        const message = `${card.title}\n\n${card.body}`;
        const execute = async () => {
          const res = await sendToSlot(slot, message);
          toast(res.ok ? `Kartu terkirim ke ${slotName(slot)}` : `Gagal: ${res.error}`);
          return [res];
        };
        await maybeQueueApproval('content', { slot, message, title: card.title }, execute);
      });
      mk('Hapus', () => {
        if (!confirm(`Hapus kartu "${card.title}"?`)) return;
        state.cards = state.cards.filter((c) => c.id !== card.id);
        save('cards', state.cards); renderKanban();
      }, 'danger');
      el.appendChild(row);
      div.appendChild(el);
    }
    board.appendChild(div);
  }
}
document.getElementById('cardSave').addEventListener('click', () => {
  const title = document.getElementById('cardTitle').value.trim();
  const body = document.getElementById('cardBody').value.trim();
  const column = document.getElementById('cardColumn').value;
  if (!title) return toast('Isi judul kartu.');
  if (state.editingCardId) {
    const card = state.cards.find((c) => c.id === state.editingCardId);
    if (card) Object.assign(card, { title, body, column });
    state.editingCardId = null;
    document.getElementById('cardSave').textContent = 'Tambah kartu';
    document.getElementById('cardCancelEdit').classList.add('hidden');
  } else {
    state.cards.push({ id: uid(), title, body, column, time: new Date().toISOString() });
  }
  save('cards', state.cards);
  document.getElementById('cardTitle').value = '';
  document.getElementById('cardBody').value = '';
  renderKanban();
});
document.getElementById('cardCancelEdit').addEventListener('click', () => {
  state.editingCardId = null;
  document.getElementById('cardTitle').value = '';
  document.getElementById('cardBody').value = '';
  document.getElementById('cardSave').textContent = 'Tambah kartu';
  document.getElementById('cardCancelEdit').classList.add('hidden');
});

// ---------- Daftar Skill & Transfer Skill (lokal) ----------
function renderSkills() {
  const list = document.getElementById('skillList');
  list.innerHTML = '';
  if (!state.skills.length) {
    list.innerHTML = '<div class="card muted">Belum ada skill. Tempel teks skill milikmu atau impor file teks.</div>';
    return;
  }
  for (const skill of state.skills) {
    const div = document.createElement('div');
    div.className = 'card skill-item';
    div.innerHTML = `<strong>${esc(skill.name)}</strong> <span class="badge">${skill.body.length} karakter</span>
      <pre>${esc(skill.body.slice(0, 4000))}${skill.body.length > 4000 ? '\n…(pratinjau dipotong)' : ''}</pre>`;
    const row = document.createElement('div');
    row.className = 'row wrap';
    const mk = (label, fn, cls) => {
      const b = document.createElement('button');
      b.className = 'btn small ' + (cls || ''); b.textContent = label;
      b.addEventListener('click', fn); row.appendChild(b);
    };
    mk('Transfer ke slot terpilih', async () => {
      const slot = Number(document.getElementById('skillTargetSlot').value);
      if (skill.body.length > 12000 && !confirm('Skill ini panjang (>12.000 karakter). Tetap kirim lewat kotak pesan?')) return;
      const res = await sendToSlot(slot, skill.body);
      toast(res.ok ? `Skill "${skill.name}" terkirim ke ${slotName(slot)}` : `Gagal: ${res.error}`);
    });
    mk('Ekspor .txt', () => {
      const blob = new Blob([skill.body], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = skill.name.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.txt';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
    mk('Hapus', () => {
      if (!confirm(`Hapus skill "${skill.name}" dari perpustakaan lokal?`)) return;
      state.skills = state.skills.filter((s) => s.id !== skill.id);
      save('skills', state.skills); renderSkills();
    }, 'danger');
    div.appendChild(row);
    list.appendChild(div);
  }
}
document.getElementById('skillSave').addEventListener('click', () => {
  const name = document.getElementById('skillName').value.trim();
  const body = document.getElementById('skillBody').value;
  if (!name || !body.trim()) return toast('Isi nama dan isi skill.');
  state.skills.push({ id: uid(), name: name.slice(0, 80), body, time: new Date().toISOString() });
  save('skills', state.skills);
  document.getElementById('skillName').value = '';
  document.getElementById('skillBody').value = '';
  renderSkills();
});
document.getElementById('skillFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 1024 * 1024) return toast('File skill terlalu besar (maks 1 MB teks).');
  const text = await file.text();
  document.getElementById('skillBody').value = text;
  if (!document.getElementById('skillName').value) {
    document.getElementById('skillName').value = file.name.replace(/\.[^.]+$/, '');
  }
  toast('File dimuat. Periksa isinya lalu klik Simpan skill.');
  e.target.value = '';
});

// ---------- Monitor, statistik, approval, unduhan ----------
function renderMonitor() {
  const grid = document.getElementById('monitorGrid');
  if (!grid) return;
  grid.innerHTML = '';
  for (let slot = 1; slot <= SLOT_COUNT; slot += 1) {
    const u = state.usage[slot];
    const card = document.createElement('div');
    card.className = 'account-card';
    card.innerHTML = `
      <div class="account-top">${avatarHtml(slot)}
        <div class="grow"><strong>${esc(slotName(slot))}</strong>
        <div class="muted small">${u && u.checkedAt ? 'Dicek ' + esc(new Date(u.checkedAt).toLocaleString()) : 'Belum dicek'}</div></div>
        <span class="dot ${slotStatus(slot).key}"></span>
      </div>
      <div style="margin:12px 0">${usageLine(slot)}
      ${u && u.percent != null ? `<div class="progress"><div style="width:${Math.min(100, u.percent)}%"></div></div>` : ''}</div>
      <div class="row">
        <button class="btn small primary" data-act="check">Cek token</button>
        <button class="btn small" data-act="open">Buka slot</button>
      </div>`;
    card.querySelector('[data-act="check"]').addEventListener('click', async (e) => {
      e.target.disabled = true;
      toast(await checkToken(slot));
      e.target.disabled = false;
    });
    card.querySelector('[data-act="open"]').addEventListener('click', () => openSlot(slot));
    grid.appendChild(card);
  }
  renderStats(); renderApprovals(); renderDownloads();
}
document.getElementById('checkAllWarm').addEventListener('click', async () => {
  const warm = [...webviews.keys()];
  if (!warm.length) return toast('Belum ada slot warm. Buka slot dulu, lalu buka Settings/Usage di Muse bila perlu.');
  for (const slot of warm) toast(await checkToken(slot));
});
document.getElementById('checkPermissionCards').addEventListener('click', async () => {
  // Hanya mendeteksi dan mengarahkan pengguna. TIDAK PERNAH mengklik otomatis.
  const warm = [...webviews.keys()];
  if (!warm.length) return toast('Belum ada slot warm untuk diperiksa.');
  let foundAny = false;
  for (const slot of warm) {
    const entry = webviews.get(slot);
    try {
      const found = await entry.el.executeJavaScript(`(() => {
        const btns = [...document.querySelectorAll('button')].filter((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 20 && r.height > 14;
        });
        const labels = btns.map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim());
        const hasApprove = labels.some((t) => /^(setuju|approve|allow|izinkan)$/i.test(t));
        const hasReject = labels.some((t) => /^(tolak|reject|deny)$/i.test(t));
        return hasApprove && hasReject;
      })()`, true);
      if (found) {
        foundAny = true;
        if (confirm(`${slotName(slot)} tampaknya menampilkan kartu izin Muse. Buka slot ini sekarang agar kamu bisa membaca dan mengklik sendiri?`)) {
          openSlot(slot);
          return;
        }
      }
    } catch { /* slot belum siap */ }
  }
  if (!foundAny) toast('Tidak terdeteksi kartu izin Muse di slot warm saat ini.');
});

function renderStats() {
  const summary = document.getElementById('statsSummary');
  const bars = document.getElementById('statsBars');
  if (!summary || !bars) return;
  const s = state.stats;
  summary.innerHTML = `<div class="row wrap">
    <span class="badge">Broadcast: ${s.broadcast || 0}</span>
    <span class="badge">Pesan tim: ${s.talk || 0}</span>
    <span class="badge">Polling: ${s.polls || 0}</span>
    <span class="badge">Vote: ${s.votes || 0}</span>
    <span class="badge">Cek token: ${s.tokenChecks || 0}</span>
    <span class="badge">Unduhan: ${s.downloads || 0}</span>
  </div>`;
  const rows = [];
  for (let slot = 1; slot <= SLOT_COUNT; slot += 1) {
    const p = s.perSlot[slot] || {};
    const total = (p.broadcast || 0) + (p.talk || 0) + (p.tokenChecks || 0) + (p.downloads || 0);
    rows.push({ slot, total });
  }
  const max = Math.max(1, ...rows.map((r) => r.total));
  bars.innerHTML = rows.map((r) => `
    <div class="stat-bar"><span>${esc(slotName(r.slot))}</span>
      <div class="progress"><div style="width:${Math.round((r.total / max) * 100)}%"></div></div>
      <span>${r.total} aksi</span></div>`).join('');
}

function renderApprovals() {
  const box = document.getElementById('approvalList');
  if (!box) return;
  box.innerHTML = '';
  if (!state.approvals.length) {
    box.innerHTML = '<div class="muted">Belum ada permintaan approval lokal. Aktifkan kewajiban approval di Pengaturan bila ingin broadcast/konten/talk ditahan dulu di sini.</div>';
    return;
  }
  for (const item of state.approvals.slice(0, 30)) {
    const div = document.createElement('div');
    div.className = 'poll';
    const preview = item.payload.message || item.payload.raw || item.payload.title || '';
    div.innerHTML = `<strong>${esc(item.kind)}</strong> <span class="badge">${esc(item.status)}</span>
      <span class="muted small">${esc(new Date(item.time).toLocaleString())}</span>
      <p class="muted">${esc(String(preview).slice(0, 300))}</p>`;
    if (item.status === 'pending') {
      const row = document.createElement('div');
      row.className = 'row';
      const approve = document.createElement('button');
      approve.className = 'btn small primary'; approve.textContent = 'Setuju & kirim';
      approve.addEventListener('click', async () => {
        item.status = 'approved';
        save('approvals', state.approvals); renderApprovals();
        const p = item.payload;
        if (item.kind === 'content') {
          const res = await sendToSlot(p.slot, p.message);
          toast(res.ok ? 'Konten terkirim setelah approval.' : 'Gagal: ' + res.error);
        } else {
          const results = await runBroadcast(p.slots || [], p.message, item.kind === 'talk' ? 'talk' : 'broadcast');
          toast('Selesai: ' + results.map((r) => `${slotName(r.slot)} ${r.ok ? 'ok' : 'gagal'}`).join(', '));
        }
      });
      const reject = document.createElement('button');
      reject.className = 'btn small danger'; reject.textContent = 'Tolak';
      reject.addEventListener('click', () => {
        item.status = 'rejected';
        save('approvals', state.approvals); renderApprovals();
      });
      row.append(approve, reject);
      div.appendChild(row);
    }
    box.appendChild(div);
  }
}

function renderDownloads() {
  const list = document.getElementById('downloadList');
  if (!list) return;
  list.innerHTML = '';
  if (!state.downloads.length) {
    list.innerHTML = '<li>Belum ada unduhan tercatat.</li>';
    return;
  }
  for (const d of state.downloads) {
    const li = document.createElement('li');
    li.textContent = `${new Date(d.time).toLocaleString()} · ${slotName(d.slot)} · ${d.filename} · ${d.state}${d.sourceHost ? ' · ' + d.sourceHost : ''} · ${d.path}`;
    list.appendChild(li);
  }
}

// ---------- Sesi ----------
function renderSessions() {
  const box = document.getElementById('sessionList');
  if (!box) return;
  document.getElementById('keepAliveGlobal').checked = Boolean(state.keepAliveGlobal);
  box.innerHTML = '';
  for (let slot = 1; slot <= SLOT_COUNT; slot += 1) {
    const st = slotStatus(slot);
    const row = document.createElement('div');
    row.className = 'session-row';
    row.innerHTML = `${avatarHtml(slot)}
      <div class="grow"><strong>${esc(slotName(slot))}</strong>
        <div class="muted small">Partisi persist:milodeck-acc${slot} · ${esc(st.label)}</div></div>
      <label class="inline"><input type="checkbox" ${state.keepAlivePerSlot[slot - 1] ? 'checked' : ''} data-keep="${slot}"> Jaga tetap hidup</label>`;
    const mk = (label, fn, cls) => {
      const b = document.createElement('button');
      b.className = 'btn small ' + (cls || ''); b.textContent = label;
      b.addEventListener('click', fn); row.appendChild(b);
    };
    mk('Buka', () => openSlot(slot));
    mk('Tutup tab RAM', () => { destroyWebview(slot); renderAccounts(); renderSessions(); });
    mk('Hapus cookie & login slot ini', async () => {
      if (!confirm(`Hapus cookie, cache, dan login ${slotName(slot)} saja? Slot lain aman. Kamu harus login lagi di slot ini.`)) return;
      destroyWebview(slot);
      await window.api.clearSession(slot);
      delete state.usage[slot]; delete state.avatars[slot];
      save('usage', state.usage); save('avatars', state.avatars);
      toast(`Sesi ${slotName(slot)} dihapus.`);
      renderAccounts(); renderSessions(); renderMonitor();
    }, 'danger');
    row.querySelector(`[data-keep="${slot}"]`).addEventListener('change', (e) => {
      state.keepAlivePerSlot[slot - 1] = e.target.checked;
      save('keepAlivePerSlot', state.keepAlivePerSlot);
      if (!e.target.checked && state.activeSlot !== slot) destroyWebview(slot);
      renderSessions();
    });
    box.appendChild(row);
  }
}
document.getElementById('keepAliveGlobal').addEventListener('change', (e) => {
  state.keepAliveGlobal = e.target.checked;
  save('keepAliveGlobal', state.keepAliveGlobal);
  if (!e.target.checked) {
    for (const slot of [...webviews.keys()]) if (slot !== state.activeSlot) destroyWebview(slot);
  }
  renderSessions(); renderAccounts();
});

// ---------- Pengaturan ----------
function applySettings() {
  document.body.classList.toggle('light', state.settings.theme === 'light');
  document.documentElement.lang = state.settings.lang;
  const dict = I18N[state.settings.lang] || I18N.id;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });
  document.getElementById('themeSelect').value = state.settings.theme;
  document.getElementById('langSelect').value = state.settings.lang;
  document.getElementById('requireApproval').checked = Boolean(state.settings.requireApproval);
  document.getElementById('updateRepo').value = state.settings.updateRepo || '';
}
document.getElementById('themeSelect').addEventListener('change', (e) => {
  state.settings.theme = e.target.value; save('settings', state.settings); applySettings();
});
document.getElementById('langSelect').addEventListener('change', (e) => {
  state.settings.lang = e.target.value; save('settings', state.settings);
  applySettings(); renderAccounts(); renderSessions(); renderMonitor(); updateWarmSummary();
});
document.getElementById('requireApproval').addEventListener('change', (e) => {
  state.settings.requireApproval = e.target.checked; save('settings', state.settings);
});

// Proxy
async function refreshProxyStatus() {
  try {
    const status = await window.api.proxyStatus();
    const fmt = (cfg) => (cfg ? `${cfg.protocol}://${cfg.host}:${cfg.port}${cfg.hasAuth ? ' (dengan auth)' : ''}` : 'tidak ada');
    const perSlot = Object.entries(status.perSlot)
      .filter(([, cfg]) => cfg)
      .map(([slot, cfg]) => `${slotName(Number(slot))}: ${fmt(cfg)}`);
    document.getElementById('proxyCurrent').textContent =
      `Proxy semua akun: ${fmt(status.all)}${perSlot.length ? ' · Per slot: ' + perSlot.join('; ') : ''}`;
  } catch (err) {
    document.getElementById('proxyCurrent').textContent = 'Gagal membaca status proxy: ' + err.message;
  }
}
document.getElementById('proxySave').addEventListener('click', async () => {
  const scope = document.getElementById('proxyScope').value;
  const config = {
    protocol: document.getElementById('proxyProtocol').value,
    host: document.getElementById('proxyHost').value.trim(),
    port: Number(document.getElementById('proxyPort').value),
    username: document.getElementById('proxyUser').value,
    password: document.getElementById('proxyPass').value
  };
  const statusEl = document.getElementById('proxyStatus');
  try {
    statusEl.textContent = 'Menerapkan proxy…';
    if (scope === 'all') await window.api.proxySet({ scope: 'all', config });
    else await window.api.proxySet({ slot: Number(scope), config });
    document.getElementById('proxyPass').value = '';
    statusEl.textContent = 'Proxy diterapkan. Gunakan Cek IP untuk mengetes koneksi slot.';
    await refreshProxyStatus();
  } catch (err) {
    statusEl.textContent = 'Gagal: ' + err.message;
  }
});
document.getElementById('proxyClear').addEventListener('click', async () => {
  const scope = document.getElementById('proxyScope').value;
  try {
    if (scope === 'all') await window.api.proxyClear({ scope: 'all' });
    else await window.api.proxyClear({ slot: Number(scope) });
    document.getElementById('proxyStatus').textContent = 'Proxy target ini dihapus.';
    await refreshProxyStatus();
  } catch (err) {
    document.getElementById('proxyStatus').textContent = 'Gagal: ' + err.message;
  }
});

// VPN & cek IP (jujur: tanpa VPN/Tor bawaan)
document.getElementById('checkIp').addEventListener('click', async () => {
  const slot = Number(document.getElementById('ipSlot').value);
  const out = document.getElementById('ipResult');
  out.textContent = `Mengecek IP ${slotName(slot)} via api.ipify.org…`;
  try {
    const res = await window.api.checkIp(slot);
    out.textContent = `${slotName(slot)} IP keluar: ${res.ip} (${res.ms} ms, via ${res.service})`;
  } catch (err) {
    out.textContent = 'Gagal cek IP (proxy/koneksi?): ' + err.message;
  }
});
document.getElementById('openVpn').addEventListener('click', async () => {
  const opened = await window.api.openVpnSettings();
  toast(opened
    ? 'Pengaturan VPN Windows dibuka. Aktifkan VPN milikmu sendiri di sana.'
    : 'Tombol ini hanya bekerja di Windows. Aktifkan VPN milikmu dari pengaturan sistem.');
});

// Update dari repo yang dikonfigurasi pengguna
document.getElementById('checkUpdate').addEventListener('click', async () => {
  const repo = document.getElementById('updateRepo').value.trim();
  const out = document.getElementById('updateResult');
  state.settings.updateRepo = repo; save('settings', state.settings);
  if (!repo) { out.textContent = 'Belum diatur. Isi owner/nama-repo milikmu dulu.'; return; }
  out.textContent = 'Memeriksa rilis…';
  try {
    const info = await window.api.checkUpdate(repo);
    const latest = String(info.latestTag || '').replace(/^v/i, '');
    const newer = latest && latest !== info.currentVersion;
    out.textContent = newer
      ? `Versi ${info.latestTag} tersedia (kamu ${info.currentVersion}).`
      : `Kamu memakai versi ${info.currentVersion}; rilis terbaru ${info.latestTag || '-'}.`;
    if (info.url && confirm(`Buka halaman rilis ${info.latestTag} di browser sistem? Aplikasi tidak akan mengunduh/menjalankan installer otomatis.`)) {
      await window.api.openExternal(info.url);
    }
  } catch (err) {
    out.textContent = 'Gagal cek update: ' + err.message;
  }
});

// ---------- Event dari main process ----------
window.api.onDownloadLog((log) => {
  const previous = state.downloads.length ? state.downloads[0] : null;
  state.downloads = log;
  const newest = log[0];
  if (newest && (!previous || previous.time !== newest.time || previous.filename !== newest.filename)) {
    bumpStat('downloads', newest.slot);
    toast(`Unduhan ${newest.state}: ${newest.filename}`);
  }
  renderDownloads();
});
window.api.onExternalOpened((url) => {
  try { toast('Dibuka di browser sistem: ' + new URL(url).hostname); } catch { /* abaikan */ }
});
window.api.onGuestNewWindow(({ guestId, url }) => {
  // Cadangan bila event new-window webview tidak tertangkap renderer:
  // cari slot pemilik guest, muat domain diizinkan di slot yang sama.
  for (const [, entry] of webviews.entries()) {
    try {
      if (entry.el.getWebContentsId && entry.el.getWebContentsId() === guestId) {
        if (isAllowedUrl(url)) entry.el.loadURL(url);
        else if (/^https?:\/\//i.test(url)) window.api.openExternal(url);
        return;
      }
    } catch { /* webview belum siap */ }
  }
});

// ---------- Papan Leader (khas MiloDeck) ----------
// Pusat komando Akun 1 (Milo Leader) untuk tim Akun 2-6. Template brief,
// pengumpul laporan, dan QC disimpan lokal (state.leader).
const TEAM_SLOTS = [2, 3, 4, 5, 6];
const LEADER_PROJECTS = {
  arena: {
    label: 'Arena Para Dewa',
    note: 'Fokus aktif: turnamen sinematik para dewa (Nusantara + dunia), Semar sebagai wasit/komentator yang hormat. Konten hiburan fiksi buatan AI.',
    tasks: {
      2: 'Usulkan hook 2 detik pertama, 3 pilihan judul, dan alasan penonton akan berkomentar/debat. Satu rekomendasi utama.',
      3: 'Tulis naskah 30-45 detik: pembuka, adu strategi, titik balik, pemenang, dan penantang episode berikutnya. Dialog singkat, Semar wasit.',
      4: 'Buat ciri tokoh yang dikunci (wajah, kostum, senjata, warna) + prompt gambar keyframe per adegan, rasio vertikal 9:16, gaya konsisten.',
      5: 'Buat prompt video per adegan (gerakan, kamera, durasi) dari keyframe TIM-VISUAL. Sebutkan alat gratis yang dipakai dan batasnya.',
      6: 'Tulis caption Facebook, teks sampul maksimal 5 kata, 5-8 hashtag, dan kalimat penutup yang mengundang komentar. Sertakan penanda hiburan fiksi AI.'
    }
  },
  piko: {
    label: 'Piko',
    note: 'Piko sedang jeda sementara (bukan ditutup). Pakai mode ini hanya bila Muhammad mengaktifkan lagi.',
    tasks: {
      2: 'Usulkan ide episode Piko yang hangat dan sederhana, satu rekomendasi utama.',
      3: 'Tulis cerita pendek per adegan, tanpa dialog panjang, emosi jelas.',
      4: 'Jaga ciri Piko tetap sama (anak kucing calico mungil, bercak hati hitam di dahi, mata zamrud, syal rajut merah) + prompt keyframe 9:16.',
      5: 'Buat prompt animasi per adegan: Piko benar-benar berjalan/berkedip, bukan slideshow.',
      6: 'Tulis caption Facebook yang hangat, teks sampul singkat, dan hashtag secukupnya.'
    }
  }
};
const REPORT_FORMAT = [
  'Format laporan WAJIB (persis seperti ini):',
  '[NAMA TIM] Status: selesai / sebagian / terhambat',
  'Hasil: ...',
  'File/link: ... (tulis "tidak ada" bila kosong)',
  'Kendala: ... (tulis "tidak ada" bila kosong)',
  'Usulan langkah berikut: ...'
].join('\n');

function leaderProject() { return LEADER_PROJECTS[state.leader.project] || LEADER_PROJECTS.arena; }
function saveLeader() { save('leader', state.leader); }

function leaderTemplateText(kind) {
  const proj = leaderProject();
  const ep = (state.leader.episode || '').trim() || '(isi episode/topik di Papan Leader)';
  const head = `Halo tim, ini Milo Leader (Akun 1). Proyek: ${proj.label}. Episode/topik: ${ep}.`;
  if (kind === 'laporan') {
    return [head, '', 'Tolong kirim laporan hasil kerjamu sekarang. Jangan menambah tugas baru.', '', REPORT_FORMAT].join('\n');
  }
  if (kind === 'revisi') {
    return [head, '',
      'Ada revisi dari Leader. Kerjakan HANYA bagian timmu yang disebut di bawah ini, bagian lain jangan diubah:',
      '- TIM-IDE: ...', '- TIM-CERITA: ...', '- TIM-VISUAL: ...', '- TIM-ANIMASI: ...', '- TIM-CAPTION: ...',
      '', REPORT_FORMAT].join('\n');
  }
  if (kind === 'status') {
    return [head, '', 'Cek status singkat: balas satu baris saja — sedang mengerjakan apa, perkiraan selesai, dan ada kendala atau tidak.'].join('\n');
  }
  const lines = [head, '', 'Kerjakan HANYA bagian timmu sendiri. Jangan mengerjakan bagian tim lain.', ''];
  for (const slot of TEAM_SLOTS) lines.push(`${slotName(slot)} (Akun ${slot}): ${proj.tasks[slot]}`);
  lines.push('', REPORT_FORMAT);
  return lines.join('\n');
}

function leaderPackText() {
  const proj = leaderProject();
  const ep = (state.leader.episode || '').trim() || '-';
  const lines = [`# Paket Laporan Tim — ${proj.label}`, `Episode/topik: ${ep}`,
    `Dikumpulkan: ${new Date().toLocaleString('id-ID')}`, '',
    'Halo Milo Leader, ini laporan tim apa adanya. Tolong periksa lolos/revisi per tim.', ''];
  for (const slot of TEAM_SLOTS) {
    const report = (state.leader.reports[slot] || '').trim();
    const qc = state.leader.qc[slot] || {};
    lines.push(`## ${slotName(slot)} (Akun ${slot})`);
    lines.push(report || '(belum ada laporan)');
    if (qc.status && qc.status !== 'belum') lines.push('', `QC Leader: ${qc.status.toUpperCase()}${qc.note ? ' — ' + qc.note : ''}`);
    lines.push('');
  }
  return lines.join('\n');
}

async function copyText(text, okMessage) {
  try {
    await navigator.clipboard.writeText(text);
    toast(okMessage);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    toast(ok ? okMessage : 'Gagal menyalin otomatis — salin manual dari kotak teks.');
    return ok;
  }
}

function renderLeader() {
  const projSel = document.getElementById('leaderProject');
  if (!projSel) return;
  projSel.value = state.leader.project;
  document.getElementById('leaderEpisode').value = state.leader.episode || '';
  document.getElementById('leaderTemplate').value = state.leader.template || 'brief';
  document.getElementById('leaderProjectNote').textContent = leaderProject().note;
  document.getElementById('leaderTemplatePreview').value = leaderTemplateText(state.leader.template || 'brief');

  const reportsBox = document.getElementById('leaderReports');
  reportsBox.innerHTML = '';
  for (const slot of TEAM_SLOTS) {
    const label = document.createElement('label');
    label.innerHTML = `${esc(slotName(slot))} <span class="muted small">(Akun ${slot})</span>`;
    const ta = document.createElement('textarea');
    ta.rows = 6;
    ta.placeholder = `Tempel laporan ${slotName(slot)} di sini…`;
    ta.value = state.leader.reports[slot] || '';
    ta.addEventListener('input', () => { state.leader.reports[slot] = ta.value; saveLeader(); });
    label.appendChild(ta);
    reportsBox.appendChild(label);
  }

  const qcBox = document.getElementById('leaderQc');
  qcBox.innerHTML = '';
  let lolos = 0; let revisi = 0;
  for (const slot of TEAM_SLOTS) {
    const qc = state.leader.qc[slot] || { status: 'belum', note: '' };
    if (qc.status === 'lolos') lolos += 1;
    if (qc.status === 'revisi') revisi += 1;
    const row = document.createElement('div');
    row.className = 'qc-row';
    const name = document.createElement('strong');
    name.textContent = `${slotName(slot)} (Akun ${slot})`;
    const sel = document.createElement('select');
    sel.innerHTML = '<option value="belum">Belum diperiksa</option><option value="lolos">Lolos</option><option value="revisi">Revisi</option>';
    sel.value = qc.status || 'belum';
    const note = document.createElement('input');
    note.type = 'text';
    note.placeholder = 'Catatan QC singkat…';
    note.value = qc.note || '';
    const persist = () => {
      state.leader.qc[slot] = { status: sel.value, note: note.value.trim() };
      saveLeader(); renderLeaderQcSummary();
    };
    sel.addEventListener('change', persist);
    note.addEventListener('input', persist);
    row.append(name, sel, note);
    qcBox.appendChild(row);
  }
  renderLeaderQcSummary(lolos, revisi);
}
function renderLeaderQcSummary(lolosArg, revisiArg) {
  let lolos = lolosArg; let revisi = revisiArg;
  if (lolos == null) {
    lolos = TEAM_SLOTS.filter((s) => (state.leader.qc[s] || {}).status === 'lolos').length;
    revisi = TEAM_SLOTS.filter((s) => (state.leader.qc[s] || {}).status === 'revisi').length;
  }
  const el = document.getElementById('leaderQcSummary');
  if (el) el.textContent = `Ringkasan QC: ${lolos} lolos · ${revisi} revisi · ${TEAM_SLOTS.length - lolos - revisi} belum diperiksa.`;
}

document.getElementById('leaderProject').addEventListener('change', (e) => {
  state.leader.project = e.target.value; saveLeader(); renderLeader();
});
document.getElementById('leaderEpisode').addEventListener('input', (e) => {
  state.leader.episode = e.target.value; saveLeader();
  document.getElementById('leaderTemplatePreview').value = leaderTemplateText(state.leader.template || 'brief');
});
document.getElementById('leaderTemplate').addEventListener('change', (e) => {
  state.leader.template = e.target.value; saveLeader(); renderLeader();
});
document.getElementById('leaderCopyTemplate').addEventListener('click', () => {
  copyText(leaderTemplateText(state.leader.template || 'brief'), 'Template tersalin.');
});
async function sendLeaderCommandText(cmd) {
  const statusEl = document.getElementById('leaderCommandStatus');
  ensureWebview(1);
  let baseline = '';
  try { baseline = packHash(extractBroadcastBlock(await pageText(1))); } catch { /* slot belum siap */ }
  state.leader.cmdWait = { since: Date.now(), baseline };
  saveLeader();
  if (statusEl) statusEl.textContent = 'Mengirim perintah ke Milo Leader…';
  const prompt = 'Muhammad memberi perintah lewat kotak Perintah MiloDeck: "' + cmd + '"\n\n'
    + 'Sebagai Leader, ubah perintah itu menjadi SATU teks broadcast untuk TIM-IDE, TIM-CERITA, TIM-VISUAL, TIM-ANIMASI, dan TIM-CAPTION. '
    + 'Broadcast harus memuat pembagian tugas tiap tim sesuai perannya, keputusan yang sudah dikunci, dan kewajiban laporan format [NAMA TIM] Status/Hasil/File-link/Kendala/Usulan langkah berikut. '
    + 'Balas HANYA dengan format ini, tanpa teks lain di luarnya:\n[BROADCAST]\n(isi broadcast)\n[/BROADCAST]';
  const res = await sendToSlot(1, prompt);
  if (statusEl) statusEl.textContent = res.ok
    ? 'Perintah terkirim ke Leader. Begitu broadcast-nya jadi, MiloDeck otomatis menyebarkannya ke 5 tim.'
    : 'Gagal mengirim ke Leader: ' + (res.error || 'tidak diketahui') + '. Pastikan Slot 1 terbuka dan sudah login.';
  return res;
}
async function transferVisualImageToAnimasi(auto) {
  const statusEl = document.getElementById('leaderCommandStatus');
  const visual = webviews.get(4);
  const animasi = webviews.get(5);
  if (!visual || !visual.domReady || !animasi || !animasi.domReady) {
    if (!auto) toast('Buka slot TIM-VISUAL dan TIM-ANIMASI dulu (atau Ruang Satu), lalu coba lagi.');
    return false;
  }
  if (statusEl) statusEl.textContent = 'Mengambil gambar terbaru dari TIM-VISUAL…';
  let dataUrl = '';
  try {
    dataUrl = await visual.el.executeJavaScript(`(async () => {
      const imgs = [...document.querySelectorAll('img')]
        .filter((i) => (i.naturalWidth || i.width) >= 200 && (i.naturalHeight || i.height) >= 200);
      if (!imgs.length) return '';
      const img = imgs[imgs.length - 1];
      try {
        const res = await fetch(img.currentSrc || img.src);
        const blob = await res.blob();
        return await new Promise((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ''));
          r.onerror = () => resolve('');
          r.readAsDataURL(blob);
        });
      } catch {
        try {
          const c = document.createElement('canvas');
          c.width = img.naturalWidth; c.height = img.naturalHeight;
          c.getContext('2d').drawImage(img, 0, 0);
          return c.toDataURL('image/png');
        } catch { return ''; }
      }
    })()`, true);
  } catch { dataUrl = ''; }
  if (!dataUrl || !String(dataUrl).startsWith('data:image/')) {
    if (statusEl) statusEl.textContent = 'Gambar keyframe belum ketemu di chat TIM-VISUAL. Pastikan gambarnya sudah tampil di slot itu.';
    if (!auto) toast('Gambar belum ketemu di TIM-VISUAL.');
    return false;
  }
  const imgHash = packHash(String(dataUrl).slice(0, 4000) + ':' + String(dataUrl).length);
  if (auto && state.leader.lastTransferredImage === imgHash) return false;
  if (statusEl) statusEl.textContent = 'Mengunggah gambar ke TIM-ANIMASI…';
  let uploaded = false;
  try {
    uploaded = await animasi.el.executeJavaScript(`(async () => {
      const dataUrl = ${JSON.stringify('__DATA_URL__')};
      const input = document.querySelector('input[type="file"]');
      if (!input) return false;
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], 'keyframe-visual.png', { type: blob.type || 'image/png' });
      const dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    })()`.replace('__DATA_URL__', String(dataUrl).replace(/"/g, '')), true);
  } catch { uploaded = false; }
  if (!uploaded) {
    if (statusEl) statusEl.textContent = 'Gagal mengunggah ke TIM-ANIMASI: kotak unggah file tidak ketemu. Buka chat TIM-ANIMASI lalu coba lagi.';
    return false;
  }
  state.leader.lastTransferredImage = imgHash;
  saveLeader();
  await new Promise((r) => setTimeout(r, 1500));
  const res = await sendToSlot(5,
    'File gambar keyframe dari TIM-VISUAL sudah terlampir di chat ini (dikirim otomatis oleh MiloDeck). '
    + 'Pakai gambar ini sebagai keyframe Adegan 1 EP001: generate 1 klip uji Google Flow Veo 3.1 Lite Frames to Video, vertikal 9:16, 8 detik, 720p, 1 output. '
    + 'Lalu laporkan format baku [TIM-ANIMASI] Status: / Hasil: / File/link: / Kendala: / Usulan langkah berikut: untuk QC Leader sebelum adegan lain dikerjakan.');
  if (statusEl) statusEl.textContent = res.ok
    ? 'Gambar keyframe terkirim ke TIM-ANIMASI beserta perintah generate-nya.'
    : 'Gambar terunggah, tetapi pesan perintah gagal terkirim: ' + (res.error || 'tidak diketahui');
  if (res.ok) toast('Keyframe TIM-VISUAL terkirim ke TIM-ANIMASI.');
  return res.ok;
}
document.getElementById('transferKeyframe').addEventListener('click', () => transferVisualImageToAnimasi(false));
document.getElementById('leaderCommandSend').addEventListener('click', async () => {
  const cmd = document.getElementById('leaderCommand').value.trim();
  if (!cmd) { toast('Tulis perintahnya dulu.'); return; }
  const res = await sendLeaderCommandText(cmd);
  if (res.ok) document.getElementById('leaderCommand').value = '';
});
document.getElementById('leaderToBroadcast').addEventListener('click', () => {
  document.getElementById('broadcastText').value = leaderTemplateText(state.leader.template || 'brief');
  document.querySelectorAll('input[name="broadcastSlot"]').forEach((box) => {
    box.checked = TEAM_SLOTS.includes(Number(box.value));
  });
  showPage('broadcast');
  toast('Template terisi di Broadcast, slot tim 2–6 terpilih. Periksa lalu kirim.');
});
document.getElementById('leaderCopyPack').addEventListener('click', async () => {
  const ok = await copyText(leaderPackText(), 'Paket laporan tersalin — tempel ke Milo Leader (Akun 1).');
  document.getElementById('leaderPackStatus').textContent = ok ? 'Paket tersalin.' : '';
});
document.getElementById('leaderDownloadPack').addEventListener('click', () => {
  const blob = new Blob([leaderPackText()], { type: 'text/markdown;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `paket-laporan-${state.leader.project}-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Paket laporan diunduh (.md).');
});
document.getElementById('leaderClearReports').addEventListener('click', () => {
  if (!confirm('Kosongkan semua laporan tim dan putusan QC di Papan Leader?')) return;
  state.leader.reports = {}; state.leader.qc = {}; saveLeader(); renderLeader();
  toast('Laporan dan QC dikosongkan.');
});


// ---------- Ruang Satu + Laporan Otomatis (v1.1) ----------
// Semua akun (1-6) tampil bersamaan dalam grid, tanpa keluar-masuk slot.
// Laporan tim dibaca otomatis dari halaman slot (best-effort), dikumpulkan,
// lalu dikirim ke Slot 1 Milo Leader. Balasan Leader ditampilkan di
// Papan Leader, jadi Muhammad tinggal membaca laporan finalnya.
const ROOM_SLOTS = [1, 2, 3, 4, 5, 6];
state.leader = Object.assign(
  { project: 'arena', episode: 'EP001 Zeus vs Poseidon', template: 'brief', reports: {}, qc: {},
    autoWatch: true, autoSend: true, sentHash: '', leaderQc: '', roomLayout: '3x2' },
  state.leader || {}
);
let collectingReports = false;

function roomLayoutDims() {
  return state.leader.roomLayout === '2x3' ? { cols: 2, rows: 3 } : { cols: 3, rows: 2 };
}
function renderRoomLabels() {
  const box = document.getElementById('roomLabels');
  box.innerHTML = '';
  if (!roomMode) return;
  const { width, height } = hostSize();
  if (!width || !height) return;
  const { cols, rows } = roomLayoutDims();
  const gap = 6; const labelH = 30;
  const cellW = (width - gap * (cols + 1)) / cols;
  const cellH = (height - gap * (rows + 1)) / rows;
  ROOM_SLOTS.forEach((slot, i) => {
    const col = i % cols; const row = Math.floor(i / cols);
    const label = document.createElement('div');
    label.className = 'room-label';
    label.style.left = (gap + col * (cellW + gap)) + 'px';
    label.style.top = (gap + row * (cellH + gap)) + 'px';
    label.style.width = cellW + 'px';
    label.style.height = labelH + 'px';
    const done = slot === 1
      ? (state.leader.leaderQc ? ' · laporan siap' : '')
      : (state.leader.reports[slot] ? ' · laporan terkumpul' : ' · menunggu laporan');
    label.innerHTML = `<strong>${esc(slotName(slot))}</strong><span class="muted small"> Akun ${slot}${done}</span>`;
    const btn = document.createElement('button');
    btn.className = 'btn small';
    btn.textContent = 'Perbesar';
    btn.addEventListener('click', () => { roomMode = false; openSlot(slot); });
    label.appendChild(btn);
    box.appendChild(label);
  });
}
function renderRoomStatus(message) {
  const el = document.getElementById('roomStatus');
  const got = TEAM_SLOTS.filter((s) => (state.leader.reports[s] || '').trim()).length;
  if (el) el.textContent = message || `Laporan terkumpul ${got}/5 tim${state.leader.leaderQc ? ' · Laporan Leader siap di Papan Leader' : ''}`;
  const watch = document.getElementById('roomAutoWatch');
  const send = document.getElementById('roomAutoSend');
  if (watch) watch.checked = Boolean(state.leader.autoWatch);
  if (send) send.checked = Boolean(state.leader.autoSend);
  const layout = document.getElementById('roomLayout');
  if (layout) layout.value = state.leader.roomLayout || '3x2';
}
function openRoom() {
  document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
  document.getElementById('page-slot').classList.add('active');
  document.getElementById('main').classList.add('slot-mode');
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.page === 'room'));
  void document.getElementById('webviewHost').offsetHeight;
  roomMode = true;
  state.activeSlot = 1;
  for (const slot of ROOM_SLOTS) ensureWebview(slot);
  for (const [s, e] of webviews.entries()) e.el.classList.toggle('hidden-view', !ROOM_SLOTS.includes(s));
  document.getElementById('slotToolbar').classList.add('room-mode');
  syncWebviewSizes();
  queueSyncWebviewSizes();
  setTimeout(syncWebviewSizes, 80);
  setTimeout(syncWebviewSizes, 350);
  updateSlotToolbar();
  renderRoomStatus();
  renderAccounts(); renderSessions();
}
function exitRoom() {
  roomMode = false;
  document.getElementById('slotToolbar').classList.remove('room-mode');
  renderRoomLabels();
  for (const slot of ROOM_SLOTS) applySlotZoom(slot);
  showPage('accounts');
}

function extractReport(text, slot) {
  const raw = String(text || '');
  const marker = `[${slotName(slot)}]`;
  let idx = raw.lastIndexOf(marker);
  if (idx < 0) {
    const m = [...raw.matchAll(/\[TIM-[A-Z]+\]\s*Status:/g)].pop();
    if (!m) return '';
    idx = m.index;
  }
  let slice = raw.slice(idx, idx + 20000);
  if (!/Status:/.test(slice.slice(0, 200)) || !/Hasil:/.test(slice)) return '';
  const lines = slice.split('\n');
  const usulanIdx = lines.findIndex((l) => /^Usulan langkah berikut:/i.test(l.trim()));
  if (usulanIdx >= 0) {
    let end = usulanIdx + 1;
    while (end < lines.length && end <= usulanIdx + 12 && lines[end].trim() && !/^(Kirim pesan|Message Muse|Tanya Muse|Ask Muse)\b/.test(lines[end].trim())) end += 1;
    slice = lines.slice(0, end).join('\n');
  }
  return slice.trim();
}
function packHash(text) {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = ((h * 31) + text.charCodeAt(i)) | 0;
  return String(h) + ':' + text.length;
}
async function sendPackToLeader(force) {
  const got = TEAM_SLOTS.filter((s) => (state.leader.reports[s] || '').trim()).length;
  if (!got) { toast('Belum ada laporan tim yang terkumpul.'); return false; }
  if (!force && state.leader.waWait) {
    const base = state.leader.waWait.baseline || {};
    const answeredSlots = TEAM_SLOTS.filter((slot) =>
      packHash((state.leader.reports[slot] || '').replace(/\s+/g, ' ')) !== base[slot]);
    if (answeredSlots.length < TEAM_SLOTS.length) {
      const missing = TEAM_SLOTS.filter((slot) => !answeredSlots.includes(slot)).map((slot) => slotName(slot)).join(', ');
      renderRoomStatus(`Menunggu jawaban tim: ${answeredSlots.length}/5 terkumpul. Belum menjawab: ${missing}. Hasil dikirim sekali setelah semua terkumpul.`);
      return false;
    }
    state.leader.waWait = null;
    state.leader.sentAt = 0; // lewati jeda anti-spam: ini hasil yang ditunggu
    state.leader.sentHash = '';
    saveLeader();
  } else if (got < TEAM_SLOTS.length && !force) return false;
  const pack = leaderPackText();
  const hash = packHash(pack.replace(/^Dikumpulkan:.*$/m, '').replace(/\s+/g, ' '));
  if (!force && hash === state.leader.sentHash) return false;
  // Anti-spam: kirim otomatis maksimal sekali per 10 menit, walau teks
  // laporan terbaca sedikit berubah tiap putaran pantau.
  if (!force && state.leader.sentAt && Date.now() - state.leader.sentAt < 10 * 60 * 1000) return false;
  const message = [
    'Halo Milo, ini paket laporan tim yang dikumpulkan otomatis oleh MiloDeck. Kamu Leader-nya.',
    'Periksa tiap tim: lolos atau revisi, alasan singkat, dan langkah berikut yang konkret.',
    'Balas HANYA dengan format ini, supaya Muhammad tinggal membaca laporan finalmu:',
    'LAPORAN LEADER',
    'Ringkasan: ...',
    'TIM-IDE: Lolos/Revisi — ...',
    'TIM-CERITA: Lolos/Revisi — ...',
    'TIM-VISUAL: Lolos/Revisi — ...',
    'TIM-ANIMASI: Lolos/Revisi — ...',
    'TIM-CAPTION: Lolos/Revisi — ...',
    'Langkah berikut untuk Muhammad: ...',
    '',
    pack
  ].join('\n');
  renderRoomStatus('Mengirim paket laporan ke Milo Leader (Slot 1)…');
  const res = await sendToSlot(1, message);
  if (res.ok) {
    state.leader.sentHash = hash;
    state.leader.sentAt = Date.now();
    saveLeader();
    toast('Paket laporan terkirim otomatis ke Milo Leader.');
    renderRoomStatus(`Paket ${got}/5 laporan terkirim ke Leader. Menunggu balasan QC…`);
    return true;
  }
  renderRoomStatus('Gagal kirim ke Leader: ' + (res.error || 'tidak diketahui'));
  return false;
}
async function checkLeaderReply() {
  const entry = webviews.get(1);
  if (!entry || !entry.domReady || !state.leader.sentHash) return;
  try {
    const text = await pageText(1);
    // Ambil blok LAPORAN LEADER terakhir yang berisi Ringkasan asli,
    // bukan template format di pesan paket yang kita kirim.
    const blocks = [...text.matchAll(/LAPORAN LEADER/g)].map((m) => m.index)
      .filter((i) => /Ringkasan:/.test(text.slice(i, i + 300)) && !/Ringkasan:\s*\.\.\./.test(text.slice(i, i + 300)));
    if (!blocks.length) return;
    const idx = blocks[blocks.length - 1];
    let slice = text.slice(idx, idx + 6000);
    slice = slice.split(/\n(?:Kirim pesan|Message Muse|Tanya Muse|Ask Muse)\b/)[0];
    slice = slice.split('# Paket Laporan Tim')[0].trim();
    // Rapikan label yang menempel tanpa baris baru dari halaman.
    slice = slice
      .replace(/LAPORAN LEADERRingkasan:/g, 'LAPORAN LEADER\nRingkasan:')
      .replace(/([^\n])(TIM-(?:IDE|CERITA|VISUAL|ANIMASI|CAPTION):)/g, '$1\n$2')
      .replace(/([^\n])(Langkah berikut untuk Muhammad:)/g, '$1\n$2')
      .trim();
    if (slice.length > 80 && (slice !== state.leader.leaderQc || state.leader.pendingWaQc)) {
      state.leader.leaderQc = slice;
      const forWa = Boolean(state.leader.pendingWaQc);
      state.leader.pendingWaQc = false;
      saveLeader();
      renderLeaderQc();
      renderRoomStatus('Laporan Leader masuk. Buka Papan Leader untuk membacanya.');
      toast('Laporan dari Milo Leader sudah masuk di Papan Leader.');
      sendLeaderQcToWa(forWa);
      if (roomMode) renderRoomLabels();
    }
  } catch { /* halaman belum siap, coba lagi di putaran berikut */ }
}
function extractBroadcastBlock(text) {
  const blocks = [...String(text || '').matchAll(/\[BROADCAST\]([\s\S]*?)\[\/BROADCAST\]/g)];
  return blocks.length ? blocks[blocks.length - 1][1].trim() : '';
}
async function checkLeaderCommand() {
  if (!state.leader.cmdWait) return;
  const entry = webviews.get(1);
  if (!entry || !entry.domReady) return;
  try {
    const block = extractBroadcastBlock(await pageText(1));
    if (!block || packHash(block) === state.leader.cmdWait.baseline) return;
    state.leader.cmdWait = null;
    state.leader.waWait = { since: Date.now(), baseline: Object.fromEntries(
      TEAM_SLOTS.map((slot) => [slot, packHash((state.leader.reports[slot] || '').replace(/\s+/g, ' '))])) };
    state.leader.pendingWaQc = true;
    saveLeader();
    const statusEl = document.getElementById('leaderCommandStatus');
    if (statusEl) statusEl.textContent = 'Broadcast dari Leader diterima, menyebarkan ke 5 tim…';
    const results = await Promise.all(TEAM_SLOTS.map((slot) => sendToSlot(slot, block)));
    const ok = results.filter((r) => r.ok).length;
    if (statusEl) statusEl.textContent = `Broadcast terkirim ke ${ok}/5 tim. Menunggu kelima tim menjawab, hasil akhir masuk Papan Leader dan grup WA.`;
    toast(`Broadcast Leader terkirim ke ${ok}/5 tim.`);
  } catch { /* coba lagi putaran berikut */ }
}
async function collectReports(manual) {
  if (collectingReports) return;
  collectingReports = true;
  try {
    let changed = 0;
    for (const slot of TEAM_SLOTS) {
      const entry = webviews.get(slot);
      if (!entry || !entry.domReady) continue;
      try {
        const report = extractReport(await pageText(slot), slot);
        if (report && report !== state.leader.reports[slot]) {
          state.leader.reports[slot] = report;
          changed += 1;
        }
      } catch { /* slot belum siap */ }
    }
    if (changed) {
      saveLeader();
      transferVisualImageToAnimasi(true).catch(() => {});
      if (document.getElementById('page-leader').classList.contains('active')) renderLeader();
      if (roomMode) renderRoomLabels();
      toast(`${changed} laporan tim terkumpul otomatis.`);
    }
    renderRoomStatus();
    if (manual && !changed) {
      const got = TEAM_SLOTS.filter((s) => (state.leader.reports[s] || '').trim()).length;
      toast(got
        ? `Tidak ada laporan baru. Terkumpul ${got}/5. Pastikan chat brief tiap tim terbuka di slotnya.`
        : 'Belum ada laporan terbaca. Pastikan chat brief tiap tim terbuka di slotnya, lalu coba lagi.');
    }
    if (state.leader.autoSend) await sendPackToLeader(false);
    await checkLeaderReply();
    await checkLeaderCommand();
  } finally {
    collectingReports = false;
  }
}
function renderLeaderQc() {
  const el = document.getElementById('leaderQcText');
  if (el) el.textContent = state.leader.leaderQc || 'Belum ada laporan dari Leader. Laporan muncul otomatis di sini setelah paket tim terkirim ke Slot 1 dan Leader membalas.';
}

document.getElementById('roomToggle').addEventListener('click', () => {
  if (roomMode) exitRoom(); else openRoom();
});
document.getElementById('roomLayout').addEventListener('change', (e) => {
  state.leader.roomLayout = e.target.value; saveLeader(); syncWebviewSizes();
});
document.getElementById('roomCollect').addEventListener('click', () => collectReports(true));
document.getElementById('roomAutoWatch').addEventListener('change', (e) => {
  state.leader.autoWatch = e.target.checked; saveLeader();
  toast(e.target.checked ? 'Pantau laporan otomatis aktif (tiap 20 detik).' : 'Pantau laporan otomatis mati.');
});
document.getElementById('roomAutoSend').addEventListener('change', (e) => {
  state.leader.autoSend = e.target.checked; saveLeader();
  if (e.target.checked) collectReports(false);
});
document.getElementById('leaderCollectNow').addEventListener('click', () => collectReports(true));
document.getElementById('leaderSendNow').addEventListener('click', async () => {
  const got = TEAM_SLOTS.filter((s) => (state.leader.reports[s] || '').trim()).length;
  if (got < TEAM_SLOTS.length && !confirm(`Baru ${got}/5 laporan terkumpul. Tetap kirim paket ke Leader sekarang?`)) return;
  await sendPackToLeader(true);
});
document.getElementById('leaderCopyQc').addEventListener('click', () => {
  if (state.leader.leaderQc) copyText(state.leader.leaderQc, 'Laporan Leader tersalin.');
  else toast('Belum ada laporan Leader.');
});
// Pantau berkala selama aplikasi terbuka dan slot tim warm.
setInterval(() => { if (state.leader.autoWatch) collectReports(false); }, 20000);


// ---------- Bot WA (v1.2): jembatan WhatsApp Web ----------
// WA Web dibuka di dalam MiloDeck (partisi sendiri, scan QR sekali).
// Laporan Leader terkirim otomatis ke chat/grup tujuan, dan perintah
// dari Muhammad di WA diteruskan ke tim. Pesan terkirim dari nomor
// Muhammad sendiri dengan awalan [MiloDeck]/[Milo Leader].
// Best-effort: tampilan WA Web bisa berubah dan mematahkan otomasi ini.
state.wa = Object.assign(
  { chatTitle: '', autoQc: true, readCmd: true, seen: [], lastQcHash: '' },
  state.wa || {}
);
let waEntry = null;
let waSeeded = false;
let waBusy = false;

function saveWa() { save('wa', state.wa); }
function waStatus(message) {
  const el = document.getElementById('waStatus');
  if (el && message) el.textContent = message;
}
function ensureWaWebview() {
  if (waEntry) return waEntry;
  const el = document.createElement('webview');
  el.setAttribute('partition', 'persist:milodeck-wa');
  el.setAttribute('allowpopups', '');
  el.setAttribute('useragent', DESKTOP_UA);
  const entry = { el, domReady: false, ready: null };
  entry.ready = new Promise((resolve) => {
    el.addEventListener('dom-ready', () => { entry.domReady = true; resolve(entry); }, { once: true });
    setTimeout(() => resolve(entry), 25000);
  });
  el.addEventListener('dom-ready', () => {
    waStatus('WA Web terbuka. Bila muncul QR, scan dari HP: WhatsApp > Perangkat tertaut > Tautkan perangkat.');
  });
  el.addEventListener('did-fail-load', (e) => {
    if (e.errorCode !== -3) waStatus('WA Web gagal memuat: ' + (e.errorDescription || e.errorCode));
  });
  document.getElementById('waHost').appendChild(el);
  waEntry = entry;
  el.src = 'https://web.whatsapp.com/';
  return entry;
}
function buildWaSendScript(title, message) {
  return `(async () => {
    const title = ${JSON.stringify(title)};
    const msg = ${JSON.stringify(message)};
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const visible = (el) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.width > 10 && r.height > 10;
    };
    const headerTitles = [...document.querySelectorAll('header span[title], header div[title]')]
      .map((e) => e.getAttribute('title'));
    const realClick = (el) => {
      if (!el) return;
      try { el.scrollIntoView({ block: 'center' }); } catch { /* abaikan */ }
      const r = el.getBoundingClientRect();
      const opts = { bubbles: true, cancelable: true, view: window,
        clientX: r.left + Math.min(40, r.width / 2), clientY: r.top + r.height / 2 };
      for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
        const Ev = type.startsWith('pointer') && window.PointerEvent ? PointerEvent : MouseEvent;
        el.dispatchEvent(new Ev(type, opts));
      }
    };
    if (!headerTitles.includes(title)) {
      const titled = [...document.querySelectorAll('span[title]')]
        .filter((e) => e.getAttribute('title') === title);
      const target = titled.find(visible) || titled[0];
      if (!target) return { ok: false, error: 'Chat/grup "' + title + '" tidak ketemu di daftar WA. Pastikan namanya persis dan chatnya ada di daftar.' };
      const row = target.closest('[data-testid="cell-frame-container"]')
        || target.closest('[role="row"]') || target.closest('[role="listitem"]') || target;
      // Klik berurutan ke beberapa lapisan elemen sampai percakapan terbuka.
      for (const el of [row, target, row.parentElement]) {
        realClick(el);
        await sleep(1200);
        if (document.querySelector('footer [contenteditable]')) break;
      }
      await sleep(800);
    }
    let box = null;
    for (let i = 0; i < 16 && !box; i += 1) {
      const candidates = [...document.querySelectorAll(
        'footer div[contenteditable="true"], footer [contenteditable], ' +
        'div[contenteditable="true"][data-tab="10"], div[contenteditable="true"][role="textbox"], ' +
        'div[contenteditable="true"][aria-label*="message" i], div[contenteditable="true"][aria-label*="pesan" i], ' +
        'div[contenteditable="true"][aria-placeholder*="message" i], div[contenteditable="true"][aria-placeholder*="pesan" i]'
      )];
      box = candidates.find(visible) || candidates[candidates.length - 1] || null;
      if (!box) await sleep(500);
    }
    if (box) {
      // Jangan menimpa draf yang sedang diketik Muhammad: tunggu sampai
      // kotak pesan kosong (terkirim/dihapus) sebelum bot mengirim.
      for (let i = 0; i < 120; i += 1) {
        const draft = (box.innerText || box.textContent || '').trim();
        if (!draft) break;
        if (i === 119) return { ok: false, error: 'Bot menunggu draf pesanmu selesai diketik/dikirim dulu.' };
        await sleep(500);
      }
    }
    if (!box) {
      const diag = {
        url: location.href,
        qr: Boolean(document.querySelector('canvas, [data-testid="qrcode"], [data-ref]')),
        chatRows: document.querySelectorAll('[role="row"], [role="listitem"]').length,
        editable: document.querySelectorAll('[contenteditable]').length,
        header: headerTitles.slice(0, 3).join(' | '),
        title: document.title
      };
      return { ok: false, error: 'Kotak pesan WA tidak ketemu. Diagnosa: ' + JSON.stringify(diag) };
    }
    box.focus();
    document.execCommand('selectAll', false, null);
    if (!document.execCommand('insertText', false, msg)) {
      box.textContent = msg;
      box.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: msg }));
    }
    await sleep(600);
    let btn = document.querySelector('button[aria-label="Send"], button[aria-label="Kirim"], span[data-icon="send"]');
    if (btn && btn.tagName !== 'BUTTON') btn = btn.closest('button');
    if (btn) { btn.click(); return { ok: true, method: 'tombol kirim' }; }
    for (const type of ['keydown', 'keypress', 'keyup']) {
      box.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
    }
    return { ok: true, method: 'Enter' };
  })()`;
}
let waSendQueue = Promise.resolve();
function sendWa(text) {
  const run = () => sendWaNow(text);
  waSendQueue = waSendQueue.then(run, run);
  return waSendQueue;
}
async function sendWaNow(text) {
  const title = (state.wa.chatTitle || '').trim();
  if (!title) { toast('Isi dulu nama grup/chat WA tujuan di halaman Bot WA.'); return false; }
  const entry = ensureWaWebview();
  await entry.ready;
  await new Promise((r) => setTimeout(r, 1000));
  try {
    const res = await entry.el.executeJavaScript(buildWaSendScript(title, text), true);
    if (res && res.ok) { waStatus(`Terkirim ke WA "${title}" (${new Date().toLocaleTimeString('id-ID')}).`); return true; }
    waStatus('Gagal kirim WA: ' + ((res && res.error) || 'tidak diketahui'));
    toast('Gagal kirim WA: ' + ((res && res.error) || 'tidak diketahui'));
    return false;
  } catch (err) {
    waStatus('Gagal kirim WA: ' + (err.message || err));
    return false;
  }
}
function formatForWa(text) {
  return String(text || '')
    .replace(/\r/g, '')
    .replace(/\[\/?BROADCAST\]/g, '')
    .replace(/Pesan asisten:\s*/g, '')
    .replace(/([^\n])(TIM-(?:IDE|CERITA|VISUAL|ANIMASI|CAPTION):)/g, '$1\n$2')
    .replace(/([^\n])(Ringkasan:|Langkah berikut[^:\n]*:|Hasil:|Kendala:|Usulan langkah berikut:|File\/link:|Keputusan terkunci[^:\n]*:|Pembagian tugas[^:\n]*:)/g, '$1\n$2')
    .replace(/([^\n\s])-\s+/g, '$1\n- ')
    .replace(/([a-z0-9"”])\.([A-Z])/g, '$1.\n$2')
    .replace(/\n(TIM-(?:IDE|CERITA|VISUAL|ANIMASI|CAPTION):|Ringkasan:|Langkah berikut[^:\n]*:|Keputusan terkunci|Pembagian tugas)/g, '\n\n$1')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
async function sendLeaderQcToWa(fromCommand) {
  if (!state.wa.autoQc || !state.leader.leaderQc) return;
  const hash = packHash(state.leader.leaderQc.replace(/\s+/g, ' '));
  if (hash === state.wa.lastQcHash) {
    // QC sama persis dengan yang sudah masuk grup: cukup catatan singkat,
    // jangan kirim ulang laporan penuhnya.
    if (fromCommand) await sendWa('[MiloDeck] QC Leader sama seperti sebelumnya, belum ada perubahan hasil tim. Ketik !laporan bila ingin dikirim ulang penuh.');
    return;
  }
  if (await sendWa('[Milo Leader]\n\n' + formatForWa(state.leader.leaderQc))) {
    state.wa.lastQcHash = hash;
    saveWa();
  }
}

const WA_TEAM_COMMANDS = { ide: 2, cerita: 3, visual: 4, animasi: 5, caption: 6 };
// Tunggu balasan satu slot lalu teruskan ke WA dengan awalan nama tim.
// Best-effort: membandingkan teks halaman sebelum/sesudah kirim.
async function relaySlotReplyToWa(slot, beforeText) {
  const name = slotName(slot);
  let lastLen = beforeText.length;
  let stable = 0;
  for (let i = 0; i < 24; i += 1) {
    await new Promise((r) => setTimeout(r, 10000));
    let text = '';
    try { text = await pageText(slot); } catch { continue; }
    if (text.length > lastLen + 40) { lastLen = text.length; stable = 0; continue; }
    if (text.length > beforeText.length + 120) {
      stable += 1;
      if (stable >= 2) {
        let tail = text.slice(beforeText.length).trim();
        tail = tail.split(/\n(?:Kirim pesan|Message Muse|Tanya Muse|Ask Muse)\b/)[0].trim();
        if (tail.length > 1800) tail = tail.slice(-1800);
        if (tail) await sendWa(`[${name}]\n\n${formatForWa(tail)}`);
        return;
      }
    }
  }
  await sendWa(`[MiloDeck] ${name} belum membalas dalam 4 menit. Cek slotnya di MiloDeck.`);
}

async function handleWaCommand(text) {
  const m = /^!(tim|milo|status|laporan|semua|ide|cerita|visual|animasi|caption)\b\s*([\s\S]*)$/i.exec(text.trim());
  if (!m) return;
  const cmd = m[1].toLowerCase();
  const arg = (m[2] || '').trim();
  if (cmd === 'status') {
    const got = TEAM_SLOTS.filter((s) => (state.leader.reports[s] || '').trim()).length;
    let waitNote = '';
    if (state.leader.waWait) {
      const base = state.leader.waWait.baseline || {};
      const missing = TEAM_SLOTS.filter((slot) =>
        packHash((state.leader.reports[slot] || '').replace(/\s+/g, ' ')) === base[slot]).map((slot) => slotName(slot));
      waitNote = missing.length ? ` Masih menunggu jawaban: ${missing.join(', ')}.` : ' Semua tim sudah menjawab.';
    }
    await sendWa(`[MiloDeck] Status: laporan terkumpul ${got}/5 tim. Episode: ${state.leader.episode || '-'}.${waitNote} ${state.leader.leaderQc ? 'Laporan Leader sudah siap.' : 'Laporan Leader belum ada.'}`);
    return;
  }
  if (cmd === 'laporan') {
    await collectReports(true);
    if (state.leader.leaderQc) { state.wa.lastQcHash = ''; await sendLeaderQcToWa(); }
    else await sendWa('[MiloDeck] Laporan Leader belum siap. Tim masih bekerja atau laporan belum terkumpul 5/5.');
    return;
  }
  if (!arg) { await sendWa(`[MiloDeck] Perintah !${cmd} perlu isi pesan. Contoh: !${cmd} revisi caption lebih lucu`); return; }
  if (cmd === 'tim') {
    state.leader.waWait = { since: Date.now(), baseline: Object.fromEntries(
      TEAM_SLOTS.map((slot) => [slot, packHash((state.leader.reports[slot] || '').replace(/\s+/g, ' '))])) };
    saveLeader();
    const results = await runBroadcast(TEAM_SLOTS,
      `Pesan Muhammad lewat WhatsApp untuk semua tim:\n${arg}\n\nKerjakan sesuai peran timmu. Laporkan dengan format baku [NAMA TIM] Status: / Hasil: / File/link: / Kendala: / Usulan langkah berikut:`,
      'broadcast');
    const ok = results.filter((r) => r.ok).length;
    state.leader.pendingWaQc = true; saveLeader();
    await sendWa(`[MiloDeck] Perintah diterima dan terkirim ke ${ok}/${TEAM_SLOTS.length} tim. Aku diam dulu sampai kelima tim menjawab, lalu hasil + QC Leader kukirim sekali di sini.`);
    return;
  }
  if (WA_TEAM_COMMANDS[cmd]) {
    const slot = WA_TEAM_COMMANDS[cmd];
    let before = '';
    try { before = await pageText(slot); } catch { /* slot belum siap */ }
    const res = await sendToSlot(slot,
      `Pesan Muhammad lewat WhatsApp untuk ${slotName(slot)}:\n${arg}\n\nBalas singkat dan jelas, karena balasanmu diteruskan ke grup WhatsApp.`);
    await sendWa(res.ok
      ? `[MiloDeck] Terkirim ke ${slotName(slot)}. Balasannya kuteruskan ke sini.`
      : `[MiloDeck] Gagal kirim ke ${slotName(slot)}: ` + (res.error || 'tidak diketahui'));
    if (res.ok) relaySlotReplyToWa(slot, before);
    return;
  }
  if (cmd === 'semua') {
    state.leader.waWait = { since: Date.now(), baseline: Object.fromEntries(
      TEAM_SLOTS.map((slot) => [slot, packHash((state.leader.reports[slot] || '').replace(/\s+/g, ' '))])) };
    saveLeader();
    const results = await runBroadcast([1, ...TEAM_SLOTS],
      `Pesan Muhammad lewat WhatsApp untuk Leader dan semua tim:\n${arg}\n\nTim: kerjakan sesuai peranmu dan laporkan format baku [NAMA TIM] Status: / Hasil: / File/link: / Kendala: / Usulan langkah berikut:. Leader: tunggu laporan tim, lalu beri QC format LAPORAN LEADER.`,
      'broadcast');
    const ok = results.filter((r) => r.ok).length;
    state.leader.pendingWaQc = true; saveLeader();
    await sendWa(`[MiloDeck] Perintah diterima dan terkirim ke ${ok}/6 akun. Aku diam dulu sampai kelima tim menjawab, lalu hasil + QC Leader kukirim sekali di sini.`);
    return;
  }
  if (cmd === 'milo') {
    const res = await sendToSlot(1, `Pesan Muhammad lewat WhatsApp untuk Milo Leader:\n${arg}`);
    await sendWa(res.ok
      ? '[MiloDeck] Terkirim ke Milo Leader (Slot 1).'
      : '[MiloDeck] Gagal kirim ke Leader: ' + (res.error || 'tidak diketahui'));
  }
}
async function pollWaCommands() {
  if (waBusy || !state.wa.readCmd || !(state.wa.chatTitle || '').trim()) return;
  const entry = ensureWaWebview();
  if (!entry.domReady) { waStatus('Bot WA: menunggu WA Web siap…'); return; }
  waBusy = true;
  try {
    const title = (state.wa.chatTitle || '').trim();
    let texts = await entry.el.executeJavaScript(`(async () => {
      const title = ${JSON.stringify(title)};
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      // Pastikan percakapan tujuan terbuka; kalau belum, klik di daftar chat.
      const headerTitles = [...document.querySelectorAll('header span[title], header div[title]')]
        .map((e) => e.getAttribute('title'));
      if (title && !headerTitles.includes(title)) {
        const target = [...document.querySelectorAll('span[title]')]
          .find((e) => e.getAttribute('title') === title);
        if (target) {
          const row = target.closest('[data-testid="cell-frame-container"]')
            || target.closest('[role="row"]') || target.closest('[role="listitem"]') || target;
          row.click(); target.click();
          await sleep(1500);
        }
      }
      // Baca perintah dari teks halaman langsung: tahan perubahan class DOM WA.
      const raw = document.body ? (document.body.innerText || document.body.textContent || '') : '';
      const found = raw.match(/!(tim|milo|status|laporan|semua|ide|cerita|visual|animasi|caption)\\b[^\\n]{0,300}/gi) || [];
      // Pesan polos HANYA dari gelembung pesan keluar di percakapan yang
      // terbuka (bukan daftar chat di kiri, bukan pesan orang lain).
      const plain = [...document.querySelectorAll('div.message-out span.selectable-text, div.message-out span.copyable-text')]
        .map((e) => (e.innerText || e.textContent || '').trim())
        .filter((l) => l.length >= 8 && l.length <= 500
          && !l.startsWith('[') && !l.startsWith('!')
          && !/^(LAPORAN LEADER|Ringkasan:|TIM-(IDE|CERITA|VISUAL|ANIMASI|CAPTION):)/.test(l))
        .slice(-20);
      return { cmds: found.map((l) => l.trim()).slice(-30), plain };
    })()`, true);
    const plainLines = (texts && Array.isArray(texts.plain)) ? texts.plain : [];
    if (!texts || !Array.isArray(texts.cmds)) { waStatus('Bot WA: pembacaan perintah tidak menghasilkan data.'); return; }
    texts = texts.cmds;
    waStatus(`Bot WA aktif · perintah terbaca di grup: ${texts.length} · cek terakhir ${new Date().toLocaleTimeString('id-ID')}`);
    const counts = {};
    const keyed = texts.map((t) => {
      const h = packHash(t);
      counts[h] = (counts[h] || 0) + 1;
      return { text: t, key: h + '#' + counts[h] };
    });
    const plainCounts = {};
    const plainKeyed = plainLines.map((t) => {
      const h = packHash(t);
      plainCounts[h] = (plainCounts[h] || 0) + 1;
      return { text: t, key: 'p' + h + '#' + plainCounts[h] };
    });
    if (!waSeeded) {
      // Putaran pertama: tandai pesan lama sebagai sudah dibaca,
      // supaya perintah lama tidak jalan lagi.
      state.wa.seen = keyed.map((k) => k.key).slice(-80);
      state.wa.plainSeen = plainKeyed.map((k) => k.key).slice(-80);
      saveWa();
      waSeeded = true;
      return;
    }
    state.wa.plainSeen = state.wa.plainSeen || [];
    for (const { text, key } of plainKeyed) {
      if (state.wa.plainSeen.includes(key)) continue;
      state.wa.plainSeen.push(key);
      state.wa.plainSeen = state.wa.plainSeen.slice(-80);
      saveWa();
      // Pesan polos dari Muhammad di grup = perintah untuk Leader.
      // Leader mengubahnya jadi broadcast, MiloDeck meneruskan ke tim.
      const res = await sendLeaderCommandText(text);
      await sendWa(res.ok
        ? '[MiloDeck] Perintah diterima. Leader menyusun broadcast-nya, lalu kuteruskan ke kelima tim. Aku diam sampai semua menjawab, hasil akhir kukirim sekali di sini.'
        : '[MiloDeck] Gagal meneruskan perintah ke Leader: ' + (res.error || 'tidak diketahui'));
    }
    for (const { text, key } of keyed) {
      if (state.wa.seen.includes(key)) continue;
      state.wa.seen.push(key);
      state.wa.seen = state.wa.seen.slice(-80);
      saveWa();
      // Abaikan teks bantuan bot sendiri yang memuat contoh perintah.
      if (/<pesan>/.test(text)) continue;
      if (/^!(tim|milo|status|laporan|semua|ide|cerita|visual|animasi|caption)\b/i.test(text)) await handleWaCommand(text);
    }
  } catch (err) { waStatus('Bot WA error baca perintah: ' + (err.message || err)); } finally {
    waBusy = false;
  }
}
function renderWa() {
  document.getElementById('waChatTitle').value = state.wa.chatTitle || '';
  document.getElementById('waAutoQc').checked = Boolean(state.wa.autoQc);
  document.getElementById('waReadCmd').checked = Boolean(state.wa.readCmd);
}
document.getElementById('waChatTitle').addEventListener('input', (e) => {
  state.wa.chatTitle = e.target.value; saveWa();
});
document.getElementById('waAutoQc').addEventListener('change', (e) => {
  state.wa.autoQc = e.target.checked; saveWa();
  if (e.target.checked) sendLeaderQcToWa();
});
document.getElementById('waReadCmd').addEventListener('change', (e) => {
  state.wa.readCmd = e.target.checked; saveWa(); waSeeded = false;
});
document.getElementById('waTest').addEventListener('click', async () => {
  if (await sendWa('[MiloDeck] Tes bot WA berhasil. Cukup ketik perintah biasa di grup ini, Leader yang menyusun broadcast dan MiloDeck meneruskannya ke tim.')) {
    toast('Tes WA terkirim.');
  }
});
document.getElementById('waSendQc').addEventListener('click', async () => {
  if (!state.leader.leaderQc) { toast('Belum ada laporan Leader.'); return; }
  state.wa.lastQcHash = '';
  await sendLeaderQcToWa();
});
setInterval(pollWaCommands, 15000);
// Bila tujuan WA sudah diatur, buka WA Web di latar supaya bot siap.
setTimeout(() => { if ((state.wa.chatTitle || '').trim()) ensureWaWebview(); }, 2500);




// ---------- Kantor visual ----------
const OFFICE_ROLES = { 1: 'Leader · QC & keputusan', 2: 'Ide, hook & judul', 3: 'Cerita & naskah', 4: 'Visual & keyframe', 5: 'Animasi & video', 6: 'Caption & hashtag' };
function officeStatus(slot) {
  if (slot === 1) {
    if (state.leader.cmdWait) return ['yellow', 'Menyusun broadcast dari perintahmu…'];
    if (state.leader.waWait) return ['yellow', 'Menunggu kelima tim menjawab…'];
    if (state.leader.leaderQc) return ['green', 'Laporan Leader siap dibaca'];
    return ['grey', 'Standby menunggu perintah'];
  }
  const report = (state.leader.reports[slot] || '').trim();
  if (state.leader.waWait) {
    const base = (state.leader.waWait.baseline || {})[slot];
    const answered = packHash(report.replace(/\s+/g, ' ')) !== base;
    return answered ? ['green', 'Sudah menjawab, laporan terkumpul'] : ['yellow', 'Sedang bekerja, menunggu jawaban…'];
  }
  return report ? ['green', 'Laporan terkumpul'] : ['grey', 'Standby'];
}
function deskHtml(slot, leader) {
  const [lamp, status] = officeStatus(slot);
  const gear = { 1: '👑', 2: '💡', 3: '📖', 4: '🎨', 5: '🎬', 6: '💬' }[slot];
  return `<div class="desk${leader ? ' leader' : ''}" data-desk="${slot}" title="Klik untuk membuka ${esc(slotName(slot))}">
    <div class="char3d slot${slot}">
      <div class="char-gear">${gear}</div>
      <div class="char-head"><span class="eye left"></span><span class="eye right"></span><span class="mouth"></span></div>
      <div class="char-body"></div>
      <span class="arm left"></span><span class="arm right"></span>
      <div class="char-shadow"></div>
    </div>
    <div class="monitor">${esc(state.leader.episode || 'Arena of Gods')}</div>
    <div class="table"></div>
    <h3>${esc(slotName(slot))}</h3>
    <div class="role">Akun ${slot} · ${OFFICE_ROLES[slot]}</div>
    <div class="status"><span class="lamp ${lamp}"></span>${esc(status)}</div>
  </div>`;
}
function renderOffice() {
  const leaderEl = document.getElementById('officeLeader');
  const desksEl = document.getElementById('officeDesks');
  if (!leaderEl || !desksEl) return;
  document.getElementById('officeEpisode').textContent = state.leader.episode || 'EP001 Zeus vs Poseidon';
  leaderEl.innerHTML = deskHtml(1, true);
  desksEl.innerHTML = TEAM_SLOTS.map((slot) => deskHtml(slot, false)).join('');
  document.querySelectorAll('[data-desk]').forEach((el) => {
    el.addEventListener('click', () => openSlot(Number(el.dataset.desk)));
  });
}
setInterval(() => {
  if (document.getElementById('page-kantor')?.classList.contains('active')) renderOffice();
}, 10000);

// ---------- Anti-idle Ruang Satu ----------
// Slot 1-6 dipanaskan otomatis saat aplikasi dibuka (bergiliran supaya
// tidak membebani jaringan) dan dijaga tetap hidup: ping ringan tiap
// 60 detik, muat ulang otomatis bila guest crash. Broadcast jadi
// langsung jalan tanpa menunggu slot bangun/login ulang.
const ROOM_KEEPALIVE_SLOTS = [1, 2, 3, 4, 5, 6];
ROOM_KEEPALIVE_SLOTS.forEach((slot, i) => {
  setTimeout(() => {
    const entry = ensureWebview(slot);
    entry.el.addEventListener('crashed', () => {
      toast(slotName(slot) + ' crash, memuat ulang otomatis…');
      try { entry.el.reload(); } catch { /* abaikan */ }
    });
  }, 1500 + i * 1200);
});
setInterval(() => {
  for (const slot of ROOM_KEEPALIVE_SLOTS) {
    const entry = webviews.get(slot);
    if (!entry) { ensureWebview(slot); continue; }
    if (!entry.domReady || entry.loading) continue;
    // Ping sangat ringan saja. Tanpa input paksa dan tanpa reload:
    // keduanya terbukti mengacaukan tampilan slot.
    entry.el.executeJavaScript('window.__milodeckPing = Date.now()').catch(() => {});
  }
}, 60000);

// ---------- Update UI otomatis (v1.3) ----------
state.settings = Object.assign({ autoUiUpdate: true }, state.settings || {});
async function refreshUiVersionInfo() {
  try {
    const info = await window.api.uiUpdateStatus();
    document.getElementById('uiVersionInfo').textContent =
      `Versi fitur ${info.uiVersion} · cangkang ${info.shellVersion}${info.usingUpdatedUi ? ' · memakai update terpasang' : ''}`;
  } catch { /* abaikan */ }
}
async function applyUiUpdate(manual) {
  const repo = (document.getElementById('updateRepo').value || state.settings.updateRepo || '').trim();
  const out = document.getElementById('updateResult');
  if (!repo) {
    if (manual) out.textContent = 'Isi dulu repo update-nya, format owner/milodeck.';
    return;
  }
  state.settings.updateRepo = repo; save('settings', state.settings);
  if (manual) out.textContent = 'Mengecek update fitur…';
  try {
    const res = await window.api.uiUpdateApply(repo);
    out.textContent = res.message || '';
    if (res.updated) {
      document.getElementById('uiRestart').classList.remove('hidden');
      toast(res.message);
    }
    refreshUiVersionInfo();
  } catch (err) {
    out.textContent = 'Gagal update: ' + (err.message || err);
    if (manual) toast('Gagal update fitur: ' + (err.message || err));
  }
}
document.getElementById('updateRepo').addEventListener('input', (e) => {
  state.settings.updateRepo = e.target.value.trim(); save('settings', state.settings);
});
document.getElementById('ecoMode').addEventListener('change', async (e) => {
  state.settings.ecoMode = e.target.checked;
  save('settings', state.settings);
  if (window.api.setEcoMode) await window.api.setEcoMode(e.target.checked).catch(() => {});
  toast(e.target.checked ? 'Mode Hemat menyala: anti-idle mati, hemat baterai.' : 'Mode Hemat mati: anti-idle menyala, slot tetap aktif saat minimize.');
});
document.getElementById('autoUiUpdate').addEventListener('change', (e) => {
  state.settings.autoUiUpdate = e.target.checked; save('settings', state.settings);
});
document.getElementById('uiUpdateNow').addEventListener('click', () => applyUiUpdate(true));
document.getElementById('uiRestart').addEventListener('click', () => window.api.restartApp());
setTimeout(() => {
  document.getElementById('autoUiUpdate').checked = Boolean(state.settings.autoUiUpdate);
  document.getElementById('ecoMode').checked = Boolean(state.settings.ecoMode);
  if (window.api.setEcoMode) window.api.setEcoMode(Boolean(state.settings.ecoMode)).catch(() => {});
  refreshUiVersionInfo();
  if (state.settings.autoUiUpdate && state.settings.updateRepo) applyUiUpdate(false);
}, 3000);


// ---------- Inisialisasi ----------
async function init() {
  applySettings();
  renderAllPickers();
  renderAccounts();
  renderRooms();
  renderTalk();
  renderPolls();
  renderKanban();
  renderSkills();
  renderMonitor();
  renderSessions();
  renderLeader();
  renderLeaderQc();
  renderRoomStatus();
  renderWa();
  updateWarmSummary();
  try {
    state.downloads = await window.api.getDownloads();
    renderDownloads();
  } catch { /* abaikan */ }
  try {
    const info = await window.api.getInfo();
    document.getElementById('aboutInfo').innerHTML =
      `Versi aplikasi ${esc(info.appVersion)} · Electron ${esc(info.electronVersion)} · Chromium ${esc(info.chromeVersion)}<br>` +
      `Data aplikasi & sesi: ${esc(info.userData)}<br>Folder unduhan: ${esc(info.downloads)}`;
  } catch { /* abaikan */ }
  refreshProxyStatus();
}
init();
