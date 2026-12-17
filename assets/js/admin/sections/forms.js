// Bagian dashboard: Bunga, Lagu, Pesan, Pengaturan Website.
import { el } from '../../ui/common.js';
import { field, group } from '../ui.js';
import { contentSection } from './content-form.js';
import { GIFTS } from '../../data/gifts.js';

export const bunga = contentSection({
  slug: 'bunga',
  title: 'Kelola Bunga',
  intro: 'Ubah tulisan pada kartu label dan gambar buket bunga.',
  previewPage: 'gift/bunga.html',
  media: [{
    urlPath: 'imageUrl', filePath: 'imagePath', kind: 'image', folder: 'bunga',
    label: 'Gambar buket', defaultUrl: '',
    defaultNote: 'Memakai ilustrasi buket biru bawaan',
    hint: 'Opsional. Paling bagus PNG/WebP dengan latar transparan. Kosongkan untuk memakai ilustrasi bawaan.',
    imageOpts: { maxSide: 1400, keepAlpha: true },
  }],
  build: ({ media }) => [
    group('Tulisan', 'Tampil di halaman Bunga.',
      field({ label: 'Judul halaman', path: 'title', max: 120 }),
      el('div', { class: 'grid-2' },
        field({ label: 'Untuk (nama penerima)', path: 'tagTo', max: 80 }),
        field({ label: 'Dari (nama pengirim)', path: 'tagFrom', max: 80 })),
      field({ label: 'Pesan pada kartu', path: 'description', type: 'textarea', rows: 4, max: 1000 })),
    group('Gambar', null, media.imageUrl),
  ],
});

export const lagu = contentSection({
  slug: 'lagu',
  title: 'Kelola Lagu',
  intro: 'Ganti judul, penyanyi, cover, dan file audio.',
  previewPage: 'gift/lagu.html',
  media: [
    {
      urlPath: 'coverUrl', filePath: 'coverPath', kind: 'image', folder: 'lagu',
      label: 'Cover lagu', defaultUrl: 'assets/img/placeholder/cover.svg', defaultNote: 'Memakai cover bawaan',
      hint: 'Gambar persegi (1:1) paling pas.', imageOpts: { maxSide: 900 },
    },
    {
      urlPath: 'audioUrl', filePath: 'audioPath', kind: 'audio', folder: 'lagu',
      label: 'File audio', defaultUrl: 'assets/audio/placeholder-melody.wav', defaultNote: 'Memakai melodi placeholder bawaan',
      allowLink: true,
      hint: 'MP3/M4A maksimal 20 MB. Gunakan lagu yang kamu punya izinnya (rekaman sendiri atau musik bebas lisensi), karena website ini publik.',
    },
  ],
  build: ({ media }) => [
    group('Informasi lagu', null,
      field({ label: 'Subjudul halaman', path: 'subtitle', max: 160 }),
      el('div', { class: 'grid-2' },
        field({ label: 'Judul lagu', path: 'title', max: 120 }),
        field({ label: 'Penyanyi', path: 'artist', max: 120 })),
      field({ label: 'Catatan tentang lagu', path: 'note', type: 'textarea', rows: 3, max: 800 })),
    group('Cover & audio', null, el('div', { class: 'grid-2 grid-2--media' }, media.coverUrl, media.audioUrl)),
  ],
});

export const pesan = contentSection({
  slug: 'pesan',
  title: 'Kelola Pesan',
  intro: 'Tulis isi surat. Pisahkan paragraf dengan satu baris kosong.',
  previewPage: 'gift/pesan.html',
  build: () => [
    group('Kepala surat', null,
      field({ label: 'Judul surat', path: 'title', max: 120 }),
      el('div', { class: 'grid-2' },
        field({ label: 'Tanggal', path: 'date', max: 80, placeholder: 'mis. 8 Desember 2026' }),
        field({ label: 'Sapaan pembuka', path: 'greeting', max: 120 }))),
    group('Isi surat', null,
      field({ label: 'Isi pesan', path: 'body', type: 'textarea', rows: 14, max: 20000, hint: 'Tekan Enter dua kali untuk membuat paragraf baru.' })),
    group('Penutup', null,
      el('div', { class: 'grid-2' },
        field({ label: 'Kalimat penutup', path: 'closing', max: 160 }),
        field({ label: 'Tanda tangan', path: 'signature', max: 80 }))),
  ],
});

export const pengaturan = contentSection({
  slug: 'settings',
  title: 'Pengaturan Website',
  intro: 'Judul website, tulisan halaman pembuka & menu, serta hadiah yang ditampilkan.',
  previewPage: 'index.html',
  build: () => [
    group('Umum', null,
      field({ label: 'Judul website (tampil di tab browser)', path: 'siteTitle', max: 80 }),
      field({ label: 'Teks kecil di bagian bawah menu', path: 'footer', max: 160 })),
    group('Halaman pembuka', null,
      field({ label: 'Teks kecil di atas pertanyaan', path: 'opening.kicker', max: 80 }),
      field({ label: 'Pertanyaan', path: 'opening.question', type: 'textarea', rows: 2, max: 200 }),
      el('div', { class: 'grid-2' },
        field({ label: 'Tombol "siap"', path: 'opening.yesLabel', max: 40 }),
        field({ label: 'Tombol "menolak"', path: 'opening.noLabel', max: 40 })),
      field({ label: 'Reaksi saat menolak', path: 'opening.noResponses', type: 'lines', rows: 5, max: 3000, hint: 'Satu kalimat per baris. Dipilih acak setiap kali tombol menolak ditekan.' }),
      el('div', { class: 'grid-2' },
        field({ label: 'Tombol menolak hilang setelah … kali', path: 'opening.maxRefusals', type: 'number', min: 1 }),
        field({ label: 'Catatan kecil di bawah kartu', path: 'opening.footnote', max: 120 }))),
    group('Halaman menu hadiah', null,
      field({ label: 'Teks kecil di atas judul', path: 'menu.kicker', max: 80 }),
      field({ label: 'Judul', path: 'menu.title', max: 120 }),
      field({ label: 'Deskripsi', path: 'menu.subtitle', type: 'textarea', rows: 2, max: 300 })),
    group('Hadiah yang ditampilkan', 'Matikan centang untuk menyembunyikan hadiah dari menu.',
      ...GIFTS.map((g) => el('div', { class: 'gift-row' },
        field({ label: `${g.no} · ${g.label}`, path: `sections.${g.key}.visible`, type: 'checkbox' }),
        field({ label: 'Deskripsi kartu', path: `sections.${g.key}.desc`, max: 160 })))),
  ],
});
