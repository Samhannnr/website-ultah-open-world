# Dirra's Little World

*"A little world, made just for you."*

Interactive 2D isometric birthday adventure game & personal website built with **React**, **TypeScript**, **Vite**, and **Phaser 3**.

## Menjalankan Aplikasi

```bash
npm install
npm run dev
```

Untuk build produksi dan pratinjau lokal:

```bash
npm run typecheck
npm run build
npm run preview
```

## Memasukkan Konten & Aset Personal Dirra

Seluruh konten placeholder terpusat di [`src/data/birthdayContent.ts`](src/data/birthdayContent.ts) agar mudah diisi tanpa mengubah logika game:

1. **Foto Galeri (6–10 foto):**
   - Simpan foto ke `public/assets/photos/` (misalnya `photo-1.jpg` sampai `photo-8.jpg`).
   - Tambahkan properti `imageUrl: '/assets/photos/photo-1.jpg'` serta isi `caption` dan `story` pada `GALLERY_PHOTOS`.
2. **Kartu Little Things:**
   - Ubah `title` dan `placeholderNote` pada `LITTLE_THINGS_CARDS`.
3. **Jejak Kenangan (Memory Trail):**
   - Isi `title` dan `narrative` pada `MEMORY_TRAIL_STOPS`.
4. **Surat Ulang Tahun:**
   - Isi `greeting`, `paragraphs`, `closing`, dan `signature` pada `BIRTHDAY_LETTER`.
5. **Video Kejutan Ulang Tahun:**
   - Simpan file video MP4 ke `public/assets/videos/birthday-surprise.mp4`.
   - Video diputar secara manual oleh pengguna dan otomatis meredupkan musik latar agar audio tidak bertabrakan.

## Kontrol Permainan

- **Desktop:** Klik area tanah/jalan untuk bergerak (A* pathfinding), atau gunakan `WASD` / `Arrow Keys`. Tekan `E` / `Enter` untuk berinteraksi dengan papan sambutan, hewan, dan pintu lokasi. Tekan `C` untuk toggle overlay debug collision.
- **Mobile / Tablet:** Gunakan Virtual Joystick di kiri bawah dan tombol Interact / `ENTER` di kanan bawah.
