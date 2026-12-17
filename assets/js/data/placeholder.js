// =========================================================
// KONTEN PLACEHOLDER
// ---------------------------------------------------------
// Ini hanya isi sementara agar tampilan bisa dilihat.
// Setelah Supabase terhubung, semua teks & foto diambil dari
// database dan diedit lewat dashboard admin — bukan dari file ini.
// Bentuk datanya sengaja sama dengan struktur database nanti.
// =========================================================

export const placeholderContent = {
  settings: {
    siteTitle: '[Judul Website]',
    opening: {
      kicker: '[teks kecil pembuka]',
      question: 'udah siap dengan kejutan dari aku?',
      yesLabel: 'siappp sayanggg',
      noLabel: 'gamau, males',
      // Reaksi sedih saat tombol "gamau, males" ditekan (dipilih acak, tidak berulang berturut-turut)
      noResponses: [
        '🥺 Kooo gituuuu? Sedih aku...',
        'Yahhh, masa gamau sih? 🥺',
        'Aku udah siapin kejutan spesial loh...',
        'Plisss, jangan bikin aku sedih 🥹',
      ],
      // Setelah sekian kali ditolak, tombol "gamau" menyerah & menghilang
      maxRefusals: 6,
      footnote: '[tanggal / catatan kecil]',
    },
    menu: {
      kicker: '[kicker menu]',
      title: '[Judul Halaman Menu]',
      subtitle: '[deskripsi singkat untuk halaman menu hadiah]',
    },
    sections: {
      foto: { visible: true, desc: '[deskripsi singkat hadiah foto]' },
      bunga: { visible: true, desc: '[deskripsi singkat hadiah bunga]' },
      lagu: { visible: true, desc: '[deskripsi singkat hadiah lagu]' },
      pesan: { visible: true, desc: '[deskripsi singkat hadiah pesan]' },
      kenangan: { visible: true, desc: '[deskripsi singkat kenangan foto]' },
    },
    footer: '[teks kecil di bagian bawah]',
  },

  foto: {
    title: '[Judul Halaman Foto]',
    subtitle: '[subjudul halaman foto]',
    photos: [
      { id: 'p1', src: 'assets/img/placeholder/foto-1.svg', caption: '[caption foto 1]' },
      { id: 'p2', src: 'assets/img/placeholder/foto-2.svg', caption: '[caption foto 2]' },
      { id: 'p3', src: 'assets/img/placeholder/foto-3.svg', caption: '[caption foto 3]' },
      { id: 'p4', src: 'assets/img/placeholder/foto-4.svg', caption: '[caption foto 4]' },
      { id: 'p5', src: 'assets/img/placeholder/foto-5.svg', caption: '[caption foto 5]' },
      { id: 'p6', src: 'assets/img/placeholder/foto-6.svg', caption: '[caption foto 6]' },
    ],
  },

  bunga: {
    title: '[Judul Halaman Bunga]',
    description: '[deskripsi / pesan singkat yang menyertai bunga]',
    tagTo: '[untuk siapa]',
    tagFrom: '[dari siapa]',
    imageUrl: '', // kosong = pakai ilustrasi buket bawaan
  },

  lagu: {
    subtitle: '[subjudul halaman lagu]',
    title: '[Judul Lagu]',
    artist: '[Nama Penyanyi]',
    coverUrl: 'assets/img/placeholder/cover.svg',
    audioUrl: 'assets/audio/placeholder-melody.wav',
    note: '[catatan tentang lagu ini]',
  },

  pesan: {
    title: '[Judul Surat]',
    date: '[tanggal]',
    greeting: '[sapaan pembuka],',
    body: '[paragraf pertama isi pesan]\n\n[paragraf kedua isi pesan]\n\n[paragraf ketiga isi pesan]',
    closing: '[kalimat penutup],',
    signature: '[nama pengirim]',
  },

  kenangan: {
    title: '[Judul Halaman Kenangan]',
    subtitle: '[subjudul halaman kenangan]',
    items: [
      { id: 'k1', src: 'assets/img/placeholder/kenangan-1.svg', caption: '[caption kenangan 1]', date: '[tanggal]' },
      { id: 'k2', src: 'assets/img/placeholder/kenangan-2.svg', caption: '[caption kenangan 2]', date: '[tanggal]' },
      { id: 'k3', src: 'assets/img/placeholder/kenangan-3.svg', caption: '[caption kenangan 3]', date: '[tanggal]' },
      { id: 'k4', src: 'assets/img/placeholder/kenangan-4.svg', caption: '[caption kenangan 4]', date: '[tanggal]' },
      { id: 'k5', src: 'assets/img/placeholder/kenangan-5.svg', caption: '[caption kenangan 5]', date: '[tanggal]' },
    ],
  },
};
