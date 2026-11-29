# Snoopy’s Little Blue Room

Wallpaper interaktif untuk Windows 10/11. Ruangan punya 16 kombinasi waktu dan cuaca, agenda, daftar tugas, Pomodoro, jurnal, catatan tempel, dan prakiraan Open-Meteo.

## Tutorial Install Lively Wallpaper & Pasang Wallpaper

### 1. Install Lively Wallpaper (Windows 10/11)

Pilih salah satu cara berikut:
- **Microsoft Store (disarankan)**: buka [Lively Wallpaper di Microsoft Store](https://apps.microsoft.com/detail/9NTM2QC6QWS7), klik **Get / Install**, lalu tunggu hingga selesai.
- **Installer resmi GitHub**: buka [halaman rilis resmi Lively](https://github.com/rocksdanister/lively/releases/latest), unduh file `lively_setup_x86_full_v*.exe`, jalankan installer, lalu ikuti langkahnya sampai selesai.

Setelah terpasang, buka aplikasi **Lively Wallpaper**.

### 2. Unduh File ZIP dari GitHub Release

- **Unduh langsung**: [Snoopys-Little-Blue-Room-Lively.zip](https://github.com/laksa-ajaa/desktop-ui/releases/latest/download/Snoopys-Little-Blue-Room-Lively.zip)
- Atau buka halaman [Releases](https://github.com/laksa-ajaa/desktop-ui/releases/latest), lalu pada bagian **Assets** unduh **`Snoopys-Little-Blue-Room-Lively.zip`**.

> **Catatan penting:** Unduh file **`Snoopys-Little-Blue-Room-Lively.zip`** (bukan `Source code (zip)`) dan **jangan ekstrak** file ZIP tersebut.

### 3. Pasang ZIP di Lively Wallpaper

1. Seret (drag & drop) file **`Snoopys-Little-Blue-Room-Lively.zip`** yang masih utuh langsung ke jendela **Lively Wallpaper** (atau klik tombol **`+` / Add Wallpaper** → **Browse** → pilih file ZIP tersebut).
2. Buka menu **Library**, lalu klik **Snoopy’s Little Blue Room** untuk memasangnya sebagai wallpaper desktop.

### 4. Aktifkan Input Keyboard agar Widget Bisa Diketik

Secara default, klik atau ketikan di desktop tidak langsung masuk ke widget web sebelum mode input diaktifkan:
1. Di aplikasi **Lively Wallpaper**, buka **Settings → Wallpaper → Interaction → Wallpaper Input**.
2. Pilih **Keyboard** (atau **Mouse & Keyboard** jika tersedia). [Panduan input Lively](https://github.com/lively-community/lively/wiki/Web-Guide-IV-%3A-Interaction)

### 5. Mengatur Wallpaper di Desktop

Di desktop, arahkan penunjuk (mouse) ke **pojok kanan bawah** wallpaper lalu klik tombol **⋯** untuk membuka **Settings** dan **Edit layout**.

## Pengaturan dan pindah data

- **Settings → Weather** menerima nama kota, distrik, atau koordinat. Untuk Jakarta Selatan, coba `South Jakarta`, `Jakarta Selatan`, atau `-6.26667, 106.80833`.
- Untuk membawa agenda Google ke wallpaper, ekspor kalender sebagai `.ics`, lalu pilih **Settings → Google Calendar → Import .ics**. [Panduan ekspor Google Calendar](https://support.google.com/calendar/answer/37111)
- Sebelum mengganti versi, simpan tugas, jurnal, catatan, dan pengaturan dari **Settings → Backups**. Di Lively, gunakan **Copy or paste a backup** untuk menyalin atau memulihkan JSON.

## Pratinjau dan pengembangan

Buka [index.html](./index.html) di Chrome atau Edge. Wallpaper memakai HTML, CSS, JavaScript, dan aset relatif. Fitur lokal berfungsi offline. Cuaca langsung dan koneksi browser ke Google Calendar membutuhkan internet.

Lihat [panduan widget dan pengujian](./FASE-3.md).
