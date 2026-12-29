@echo off
setlocal
cd /d "%~dp0"
echo === MiloDeck (Tidak Resmi) - Build Portable ===
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js tidak ditemukan. Install Node.js LTS dari https://nodejs.org lalu jalankan lagi file ini.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo npm tidak ditemukan. Install Node.js LTS dari https://nodejs.org lalu jalankan lagi file ini.
  pause
  exit /b 1
)
echo [1/3] Memeriksa sintaks...
call npm run check
if errorlevel 1 (
  echo Pemeriksaan sintaks gagal.
  pause
  exit /b 1
)
echo [2/3] Mengunduh dependensi (Electron)...
call npm install
if errorlevel 1 (
  echo npm install gagal. Periksa koneksi internet.
  pause
  exit /b 1
)
echo [3/3] Membuat paket portable Windows x64 di folder dist...
call npm run dist-win
if errorlevel 1 (
  echo Packaging gagal.
  pause
  exit /b 1
)
echo.
echo Selesai. Jalankan: dist\MiloDeck-win32-x64\MiloDeck.exe
echo Folder portable itu bisa disalin ke komputer Windows 64-bit lain.
pause
endlocal
