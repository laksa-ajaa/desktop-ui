# Snoopy’s Little Blue Room — Fase 1

Buka [index.html](./index.html) di browser untuk melihat susunan ruangan dan widget. Tangkapan layar Full HD tersimpan lokal dari Chrome di Windows. Pratinjau berasio 16:9 dan memakai berkas lokal. Jam, kalender, cuaca, status tugas, timer, dan suasana hati berisi data contoh.

## Inventaris aset

Sebelum pengerjaan, folder `assets/` belum ada. Setelah pratinjau dibuat, pengguna menambahkan [lembar Snoopy dan Woodstock](./assets/room/Snoopy%20and%20Woodstock%20Sticker%20Collection.png). File sumber berformat PNG 1536 × 1024 dengan kanal alfa. Pose masih berada dalam satu lembar.

| Aset | Status | Penempatan atau kebutuhan |
| --- | --- | --- |
| [Ilustrasi ruangan siang](./assets/room/study-day.webp) | Dibuat untuk Fase 1 | WebP 1672 × 941. Memuat jendela, awan, meja, laptop, lampu, rak, tanaman, jam dinding, dan rumah anjing. |
| Kalender kertas, daftar tugas, sticky note, dan buku jurnal | Tersedia di preview | Elemen HTML/CSS. Timer ada di dalam layar laptop. |
| Snoopy berjalan | Satu pose di lembar sumber | Pose dapat berpindah di lantai sekitar meja. Siklus langkah memerlukan frame tambahan. |
| Snoopy tidur | Pose tersedia di lembar sumber | Atap rumah disisakan untuk pose ini. |
| Snoopy membaca | Pose tersedia di lembar sumber | Area meja atau sisi karpet. |
| Snoopy bereaksi saat diklik | Pose tersedia di lembar sumber | Pose memeluk Woodstock dapat menjadi reaksi klik. |
| Woodstock bergerak | Satu pose terbang di lembar sumber | Pose dapat melintas di sekitar jendela dan rak. Siklus kepakan memerlukan frame tambahan. |
| Layer cuaca dan cahaya | Belum tersedia sebagai aset terpisah | Langit dan awan yang dapat dipisahkan dari bingkai jendela, serta tampilan cahaya siang, malam, dan hujan untuk Fase 2. |
| Audio | Belum tersedia | Bunyi timer dan ambience, jika diinginkan. |

Jika menyediakan frame tambahan, sertakan ukuran frame, urutan, durasi, dan titik pijak bila tersedia. Tangkapan layar Fase 1 diambil sebelum lembar karakter ditambahkan. Rumah anjing yang tampak pada tangkapan layar merupakan bagian dari ilustrasi lingkungan.

## Keputusan visual

- Jam besar dan kalender gantung mengisi dinding kiri. Cuaca dan daftar tugas berada di atas rak. Catatan berwarna hangat dan jurnal berwarna dusty blue mengambil warna dari furnitur.
- Struktur HTML menyediakan layer latar, furnitur, karakter, cuaca, dan widget. Untuk persetujuan visual, furnitur dan awan menyatu dalam satu gambar latar. Pemisahan gambar untuk gerak dan oklusi dilakukan saat pengerjaan animasi.
- Komposisi 16:9 dan ukuran relatif dirancang untuk Full HD, QHD, dan 4K. Resolusi berkas ilustrasi untuk tahap ini adalah 1672 × 941.
- [Halaman referensi Pixel Desktop](https://bayuherusantoso.com/pixel-desktop) gagal dimuat saat diperiksa. Susunan ini mengikuti arahan dan daftar widget dalam brief.

## Prompt ilustrasi

Ilustrasi dibuat dengan generator gambar bawaan. Prompt yang digunakan:

> Create the background illustration for a desktop wallpaper, wide 16:9 full bleed. Output as wide as possible. Cozy baby-blue study room, midcentury classic American newspaper comic environmental drawing with hand-inked thin muted navy contours, matte flat color gouache on subtle paper, airy early-morning sunlight. Entirely EMPTY room, absolutely no characters, no people, no animals, no dogs, no birds, no silhouettes, no lettering or numbers anywhere. Front elevation eye-level camera, broad clean shapes, no 3D render, no pixels, no photorealism, no anime. Layout precise: tall broad four-pane rounded rectangular window with cream curtains and pastel blue sky and small ivory clouds centered around x=49%, y=33%, spanning x=33–66%, y=12–54%; centered wooden writing desk beneath spanning x=28–69%, desk surface at y=68%, legs to y=91%; an open small dusty blue laptop centered x=48% around y=60%, pale simple visible laptop display; cream bent-neck desk lamp beside it around x=62%; pencil cup. Small round analog wall clock right of window x=72%, y=19%. Open wall-mounted bookshelf with dusty blue and cream books between y=40–58%, x=76–96%, leaving space above and below. Potted leafy houseplant on floor x=91% at y=77%. Small empty dusty-blue doghouse with terracotta desaturated roof in lower left, centered around x=15%, y=77%, front faces camera with black doorway, roof left clear for a future character overlay. Minimal oat-colored oval rug under the desk and doghouse area, washed blue plank floor. Keep upper left x=4–30%, y=8–58% visually quiet pale blue blank wall to overlay clock and paper widgets. Keep upper right corner pale and quiet. Warm ivory wood and dusty-blue/white with small muted clay and sage accents. Restrained, clean illustrative composition with thin textured linework and natural contour variation. No stickers, no overlay UI, no cards, no text. Borderless.
