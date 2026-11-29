# Snoopy’s Little Blue Room — Fase 2

Buka [index.html](./index.html) langsung di browser. Kontrol suasana ada di kanan bawah. Tangkapan layar Full HD yang tersimpan lokal menampilkan pagi cerah. Preview dibuka dengan pilihan **Pagi · Cerah**. Pilih **Ikuti jam perangkat** untuk mengubah waktu suasana otomatis berdasarkan jam lokal. Cuaca pada tahap ini dipilih secara manual dan berfungsi offline.

## Aset ruangan

Enam belas latar mencakup pagi, siang, sore, dan malam untuk kondisi cerah, mendung, hujan, dan badai. Preview memakai versi WebP yang lebih kecil dari berkas JFIF sumber. Gambar memuat ruangan dan furnitur. Awan dan hujan bergerak pada layer efek yang dibatasi kaca. Latar badai sudah memuat gambar petir.

Agar latar baru langsung terbaca setelah halaman dimuat ulang, simpan di `assets/room/` dengan format nama `waktu-cuaca.webp`, `waktu cuaca.jfif`, atau `waktu_cuaca.jfif`. Pilihan nama waktu adalah `pagi`, `siang`, `sore`, dan `malam`. Pilihan nama cuaca adalah `cerah`, `mendung`, `hujan`, dan `badai`. Pertahankan komposisi 16:9 dan posisi jendela agar efek tetap masuk ke kaca. Saat aset yang cocok belum tersedia, preview memakai latar pagi untuk cuaca yang dipilih dan menyesuaikan cahaya sementara.

## Karakter

Pose asli dipotong dari satu lembar ke `assets/characters/` sebagai PNG transparan dengan rasio asli. Snoopy bergantian membaca, bergerak melintasi lantai, dan tidur di karpet dekat rumah. Setiap pose memakai ukuran dan posisi yang disesuaikan, dengan bayangan di titik pijaknya. Menu **Posisi Snoopy** menyediakan **Ikuti pose**, **Depan meja**, **Dekat rumah**, dan **Dekat tanaman**. Klik Snoopy atau gunakan Tab lalu Enter untuk melihat pose bersama Woodstock di lokasi yang sama. Woodstock terbang di sekitar jendela. Perpindahan memakai satu pose berjalan dan satu pose terbang dari sumber. Siklus langkah dan kepakan bisa ditambahkan jika tersedia frame pose tambahan.

Preview mengikuti pengaturan pengurangan gerak sistem dan menjeda animasi otomatis saat dokumen tersembunyi. Jam, kalender, Pomodoro, dan widget lain masih menampilkan konten contoh. Integrasi cuaca aktual dan penyimpanan widget masuk ke Fase 3. Pengujian melalui Lively WebView2 masuk ke fase integrasi.

Pengujian di Chrome Windows mencakup 16 latar, tiga posisi manual, posisi pijakan, reaksi klik, waktu otomatis, hujan, dan pengurangan gerak. Cadangan untuk latar yang belum tersedia juga diperiksa sebelum aset siang, sore, dan malam ditambahkan.
