# Portofolio RV7

Website portofolio pribadi dengan empat halaman: **Home**, **About me**, **Stats**, dan **Journey**.

Dibuat dengan React 19, TypeScript, Tailwind CSS v4, Motion, Recharts, dan Vite. Struktur folder mengikuti shadcn (`src/components/ui`).

## Halaman

- **Home**: hero editorial dengan animasi pembuka, nama besar di belakang foto, dan surat yang mengetik sendiri.
- **About me**: perkenalan, proyek kuliah, esai filsafat, dan kegiatan di luar kelas.
- **Stats**: animasi Gateway Flow, angka ringkas, dan diagram batang aktivitas proyek bulan Desember.
- **Journey**: cincin kartu 3D yang berputar.

## Menjalankan

```bash
npm install
npm run dev
```

## Memperbarui chart aktivitas

```bash
npm run activity
```

Script `scripts/update-activity.mjs` membaca tanggal terakhir file diubah di folder-folder proyek (satu tingkat di atas folder ini) ditambah riwayat commit Git tiap proyek, lalu menulis ulang `src/data/december-activity.ts`. Daftar folder untuk tiap proyek ada di bagian `PROJECTS`, dan repo-nya di `REPOS`, dalam script itu.
