# Hadiah Digital — Aesthetic Soft Blue Digital Scrapbook

Website statis (HTML, CSS, JS murni — tanpa build). Konten akan dikelola lewat dashboard admin + Supabase (Tahap 3–5).

## Menjalankan di laptop
```
node tools/serve.mjs        # lalu buka http://localhost:5500
node tools/screenshot.mjs   # uji otomatis + screenshot (HP & laptop) ke folder screenshots/
```

## Struktur
| Folder | Isi |
|---|---|
| `index.html`, `menu.html` | Halaman pembuka & menu hadiah |
| `gift/` | 5 halaman hadiah: foto, bunga, lagu, pesan, kenangan |
| `admin/` | Dashboard admin (Tahap 3) |
| `assets/css/` | `base.css` (warna, font, komponen) + `pages/` per halaman |
| `assets/js/config.js` | Konfigurasi Supabase (hanya URL + anon key) |
| `assets/js/data/` | Lapisan data (`content.js`), placeholder, daftar hadiah |
| `assets/js/ui/` | Komponen bersama: ornamen SVG, lightbox, buket, kerangka halaman |
| `assets/js/pages/` | Logika tiap halaman |
| `assets/img/`, `assets/audio/` | Aset & placeholder (buatan sendiri, bebas hak cipta) |
| `supabase/` | Skema database & kebijakan keamanan (Tahap 4–5) |
| `tools/` | Server lokal, uji otomatis, generator placeholder |
