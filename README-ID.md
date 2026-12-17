# Wedding Photobooth — Dicky & Rani

Versi tampilan yang diperbarui untuk project Next.js + Supabase.

## Pembaruan tampilan
- Tema wedding elegan dengan warna ivory, champagne, dan gold.
- Layout responsif untuk HP, tablet, dan desktop.
- Tombol shortcut Beranda, Kamera, Galeri, dan Admin di halaman terkait.
- Dashboard admin dengan kartu statistik, pencarian nama tamu, refresh, dan shortcut cepat.
- Kartu foto, halaman kamera, galeri, dan login admin diperhalus.
- Alur hapus foto diperbaiki: data tabel dihapus terlebih dahulu; jika gagal, file Storage tidak disentuh.

## 1. Persiapan

Install Node.js versi 20 atau lebih baru. Buka folder project di VS Code, lalu jalankan:

```bash
npm install
```

## 2. Hubungkan Supabase

1. Salin `.env.example` menjadi `.env.local`.
2. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` dari Supabase Project Settings > API.
3. Jangan pernah memasukkan `service_role` key ke frontend atau membagikan file `.env.local`.

## 3. Supabase yang sudah dipakai sebelumnya

Project ini tetap menggunakan konfigurasi yang sama:
- Storage bucket: `wedding-photos` (Public).
- Tabel: `public.photos`.
- Kolom: `id`, `guest_name`, `image_path`, `created_at`.
- Supabase Auth untuk login admin.

Jika database dan upload sebelumnya sudah berjalan, **tidak perlu menjalankan ulang SQL setup** hanya untuk memperbarui tampilan. File `supabase/setup.sql` disertakan sebagai referensi setup awal. Jangan jalankan ulang tanpa memeriksa policy yang sudah ada.

Jika membuat project Supabase baru:
1. Buat bucket `wedding-photos` dan atur sebagai Public.
2. Jalankan `supabase/setup.sql` setelah mengganti `GANTI_DENGAN_EMAIL_ADMIN` dengan email admin pada kedua bagian.
3. Buat user admin melalui Authentication > Users > Add user.
4. Aktifkan Realtime untuk tabel `photos` melalui Database > Publications > `supabase_realtime`.

## 4. Jalankan

```bash
npm run dev
```

Buka:
- Landing: http://localhost:3000
- Kamera: http://localhost:3000/camera
- Galeri: http://localhost:3000/gallery
- Admin: http://localhost:3000/admin

Akses kamera di HP memerlukan HTTPS (localhost merupakan pengecualian). Saat deploy, gunakan HTTPS.

## 5. Memperbarui folder project lama

1. Buat salinan/backup folder project lama terlebih dahulu.
2. Ekstrak ZIP ini.
3. Salin file project baru ke folder kerja yang akan digunakan.
4. Pertahankan file `.env.local` milikmu. File tersebut tidak disertakan dalam ZIP karena berisi konfigurasi pribadi.
5. Jalankan `npm install`, lalu `npm run dev`.

## 6. Catatan keamanan

- Publishable key memang digunakan di browser, tetapi RLS wajib aktif.
- Jangan gunakan `service_role` key di frontend atau variabel `NEXT_PUBLIC_`.
- Penghapusan foto dibatasi oleh policy RLS berdasarkan email JWT admin.
- Foto berada di bucket publik; siapa pun yang memiliki URL foto dapat melihatnya.
- SQL memberikan akses upload kepada tamu anonim agar photobooth dapat digunakan tanpa login. Untuk acara publik berskala besar, tambahkan pembatasan ukuran/rate-limit atau pindahkan upload ke endpoint server yang tervalidasi.
- Pemeriksaan sesi dashboard berjalan di browser. Operasi hapus tetap dibatasi RLS, tetapi untuk perlindungan penuh seluruh halaman admin gunakan middleware/server-side authorization sebelum menambah fitur sensitif.

## Pembaruan animasi (GSAP + Lenis)
- Dependensi baru: `gsap`, `@gsap/react`, dan `lenis`. Jalankan `npm install` sekali setelah mengekstrak ZIP ini.
- Scroll halus memakai Lenis (`components/SmoothScroll.tsx`) dan disinkronkan dengan ticker GSAP.
- Animasi masuk komponen memakai `components/Reveal.tsx`, angka statistik memakai `components/CountUp.tsx`, dan pratinjau foto memakai `components/Lightbox.tsx`.
- Tombol memakai `components/Button.tsx` dengan efek tekan dari GSAP.
- Animasi otomatis dimatikan untuk pengguna yang mengaktifkan "reduce motion" di perangkatnya.

## Bingkai foto
- Ada 3 bingkai di `public/frames/`: Happy Wedding (1 foto), Wedding Post (2 foto), dan Biru Kenangan (3 foto).
- Data setiap bingkai (ukuran, posisi slot, warna ucapan) ada di `lib/frame-data.ts`.
- Jumlah foto mengikuti bingkai: 1, 2, atau 3 slot. Tamu mengambil foto satu per satu dengan hitung mundur.
- Ucapan (opsional) dicetak di bawah bingkai. Nama dan ucapan tersimpan di dalam file foto, jadi tidak perlu mengubah database.
- Tamu bisa mengunduh hasil akhir setelah disimpan, dan dari galeri.
