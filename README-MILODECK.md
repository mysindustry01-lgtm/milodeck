# MiloDeck v1.3.0 — Meja Kerja Tim Muse

Aplikasi Windows orisinal buatan **Milo** untuk **Muhammad Sidik**.
Bukan aplikasi resmi Muse/Meta, dan bukan salinan Musenatix.
Fungsinya mirip kebutuhan yang sama: banyak akun Muse dalam satu aplikasi,
ditambah papan komando khusus tim Muhammad.

## Cara pakai (singkat)

1. Ekstrak zip portable ke folder baru.
2. Jalankan `MiloDeck-win32-x64\MiloDeck.exe`.
3. Bila Windows SmartScreen muncul (aplikasi belum ditandatangani digital):
   klik **More info → Run anyway**.
4. Login tiap akun di slotnya masing-masing:
   - Slot 1 **Milo Leader**
   - Slot 2 **TIM-IDE**, 3 **TIM-CERITA**, 4 **TIM-VISUAL**,
     5 **TIM-ANIMASI**, 6 **TIM-CAPTION**
   - Slot 7–10 cadangan
5. Nama slot bisa diganti kapan saja (tombol Ganti nama).

Aplikasi lama (Musenatix Windows) tidak diubah dan tetap bisa dipakai.
MiloDeck memakai folder data sendiri (`%APPDATA%\milodeck`), jadi login
di MiloDeck mulai dari awal. Sesi lama tidak dipindah otomatis demi keamanan.

## Yang khas MiloDeck

- **Preset tim 6 akun** Muhammad sejak pertama dibuka.
- **Papan Leader**: mode proyek Arena Para Dewa (fokus) / Piko (jeda),
  episode yang sedang dikerjakan.
- **Template Broadcast**: brief putaran per tim, minta laporan format baku,
  revisi, dan cek status. Tombol *Isi ke Broadcast* otomatis memilih
  slot tim 2–6.
- **Pengumpul Laporan**: tempel laporan tiap tim, gabung jadi satu paket,
  salin ke Milo Leader atau unduh sebagai file `.md`.
- **Papan QC**: putusan lolos/revisi + catatan per tim, tersimpan lokal.
- Tema indigo-emas arena, nama dan ikon sendiri.

## Baru di v1.1: Ruang Satu + Laporan Otomatis

- Menu **Ruang Satu**: Akun 1-6 tampil bersamaan dalam grid 3x2 atau 2x3,
  tanpa keluar-masuk slot. Tombol **Perbesar** di tiap kotak untuk fokus
  ke satu akun.
- **Pantau otomatis** (tiap 20 detik): laporan berformat `[TIM-...] Status:`
  dibaca otomatis dari halaman slot tim yang terbuka.
- **Kirim ke Leader otomatis**: begitu 5/5 laporan terkumpul, paketnya
  dikirim sendiri ke Slot 1 Milo Leader. Balasan QC Leader tampil di
  **Papan Leader > Laporan dari Milo Leader**. Tanpa copy-paste.
- Syaratnya: chat brief tiap tim terbuka di slotnya dan MiloDeck tetap
  terbuka. Bila aplikasi baru dibuka ulang, buka chat brief tiap slot
  sekali supaya laporannya terbaca. Pembacaan bersifat best-effort;
  pengumpul manual tetap tersedia sebagai cadangan.
- Update dari v1.0.0: tutup MiloDeck lama, ekstrak v1.1.0 ke folder baru,
  jalankan. Login dan data tetap tersimpan, tidak perlu pindah login lagi.

## Baru di v1.2: Bot WA

- Menu **Bot WA**: WhatsApp Web di dalam MiloDeck. Scan QR sekali dari HP
  (WhatsApp > Perangkat tertaut > Tautkan perangkat).
- Isi **nama grup/chat tujuan persis** (mis. grup khusus tim), lalu
  **Tes kirim ke WA**. Laporan Milo Leader terkirim otomatis ke chat itu
  dengan awalan [Milo Leader].
- Perintah dari WA (hanya dari pesan yang kamu kirim sendiri, chat tujuan
  harus terbuka di tampilan Bot WA):
  - `!status` cek laporan terkumpul
  - `!laporan` kumpulkan laporan + kirim laporan Leader
  - `!tim <pesan>` teruskan perintah ke semua tim
  - `!milo <pesan>` kirim pesan ke Milo Leader Slot 1
- Pesan bot terkirim dari nomormu sendiri. Ini otomasi WA Web tidak resmi
  dan best-effort: tampilan WA bisa berubah, dan WhatsApp bisa membatasi
  nomor yang terdeteksi otomatisasi berlebihan. Pakai wajar, hanya untuk
  grup/chatmu sendiri. MiloDeck dan PC harus tetap menyala.
- Update dari versi sebelumnya: tutup MiloDeck lama, ekstrak v1.2.0 ke
  folder baru, jalankan. Login akun tetap tersimpan.

## Baru di v1.3: Update Otomatis (download besar terakhir)

- Cangkang aplikasi tetap di PC. Fitur/tampilan (renderer, ±133 KB)
  diperbarui otomatis dari repo GitHub Milo: aplikasi mengecek
  `update/manifest.json`, mengunduh file yang berubah, memverifikasi
  hash SHA-256, memasangnya, lalu meminta restart. Update rusak
  otomatis dibuang dan kembali ke tampilan bawaan.
- Pengaturan > Update Aplikasi: isi repo `owner/milodeck`, aktifkan
  "Update fitur otomatis", atau klik "Cek & pasang update".
- Milo memperbarui fitur dengan mengubah file renderer + menaikkan
  versi di manifest lalu push ke repo. Pengguna tidak download lagi.
- Download besar hanya perlu lagi bila mesin/cangkang berubah
  (manifest menyatakan minShell lebih baru).

## Fitur lain

- 10 slot akun Muse, sesi login terpisah per slot, zoom + Pas layar.
- Broadcast ke slot terpilih, mention `@NamaSlot` / `@Akun2`.
- Ruang Tim (ruangan divisi, polling), Stok Konten (kanban),
  Daftar Skill + transfer, Monitor token (dibaca dari teks halaman,
  bukan API resmi), statistik lokal, pusat approval lokal.
- Sesi/RAM per slot, proxy manual milik sendiri, cek IP per slot.
- Semua data tim/konten/skill/QC tersimpan lokal di komputer ini.

## Batasan jujur

- Tidak ada klik **Setuju otomatis** pada kartu izin Muse. Pembayaran,
  hapus data, password, dan OTP selalu kamu klik sendiri.
- Tidak ada VPN/Tor bawaan. Proxy hanya yang kamu isi sendiri;
  operator proxy dapat melihat metadata lalu lintasmu.
- Broadcast/Ruang Tim bekerja lewat kotak pesan halaman Muse
  (otomasi tampilan), jadi bisa berubah bila tampilan Muse berubah.
  Pembacaan balasan Ruang Tim bersifat best-effort.
- Akun Muse disiapkan sendiri; risiko memakai banyak akun dan otomasi
  pengiriman pesan ditanggung pengguna.
- Belum diuji di PC Windows Muhammad; yang sudah lolos: pemeriksaan
  sintaks, pemeriksaan id elemen antarmuka, dan packaging Windows x64.
  Kabari Milo bila ada tampilan yang tidak pas, nanti diperbaiki.

## Build dari source

Butuh Node.js LTS. Jalankan `build.bat`, atau:

```
npm install
npm run check
npm run dist-win
```

Hasil portable ada di `dist\MiloDeck-win32-x64\MiloDeck.exe`.
