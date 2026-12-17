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
    siteTitle: 'A Little Piece of Us',
    opening: {
      kicker: 'halooo pacarkuuu',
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
      footnote: '18 Desember 2026',
    },
    menu: {
      kicker: '[kicker menu]',
      title: 'Little Things I Made for You',
      subtitle: 'a little surprise, made with love, just for you.',
    },
    sections: {
      foto: { visible: true, desc: 'Our Little Memories' },
      bunga: { visible: true, desc: 'Bunga kecil untuk seseorang yang aku sayang' },
      lagu: { visible: true, desc: 'Sebuah lagu yang menggambarkan kita' },
      pesan: { visible: true, desc: 'baca yaaa' },
    },
    footer: '',
  },

  foto: {
    title: 'Potongan Cerita Kita',
    subtitle: 'Beberapa momen sederhana yang akan selalu aku ingat',
    photos: [
      { id: 'p1', src: 'assets/img/gallery/foto-1-pertama-ketemu.webp', caption: 'ini pertama kali aku sama faqih ketemu' },
      { id: 'p2', src: 'assets/img/gallery/foto-2-faqih-nembak.webp', caption: 'disini faqih nembak akuu wkwkw' },
      { id: 'p3', src: 'assets/img/gallery/foto-3-pulang-ke-serang.webp', caption: 'pulang ke serang dalam keadaan punya pacar hehee' },
    ],
  },

  bunga: {
    title: 'Flowers for My Favorite Person',
    description: 'untuk pacarku, terima kasih sudah tumbuh dan bertahan sejauh ini bersama aku. kalau suatu hari kamu merasa lelah, semoga bunga kecil ini bisa mengingatkan bahwa ada seseorang yang selalu mendoakan dan menyayangimu dari jauh. 🌷',
    tagTo: 'Ahmad Fadih',
    tagFrom: 'enaiii',
    imageUrl: '', // kosong = pakai ilustrasi buket bawaan
  },

  lagu: {
    subtitle: 'Even miles apart, my heart stays with you.',
    title: 'Percaya Jarak',
    artist: '',
    coverUrl: 'assets/img/cover-lagu-photomatics.webp',
    audioUrl: 'assets/audio/placeholder-melody.wav',
    youtubeId: '1CJZBxJTS_Y',
    note: `Bii, lagu ini mengingatkan aku sama kita. tentang dua orang yang sedang belajar mencintai meskipun ga selalu bisa berada di tempat yang sama. tentang rindu yang terkadang cuma bisa disampaikan lewat suara, pesan, dan doa.

mungkin jarak membuat kita ga bisa bertemu kapan pun kita mau. ada pelukan yang harus ditunda, ada cerita yang harus menunggu waktu, dan ada banyak momen yang cuma bisa kita bayangkan untuk sementara.

tapi aku berharap kita selalu punya alasan untuk percaya bahwa jarak bukan akhir dari cerita kita. semoga kita tetap saling menjaga, saling percaya, dan ga pernah lelah mengusahakan pertemuan-pertemuan berikutnya.

sampai nanti kita ga perlu lagi menghitung jarak dan waktu untuk bisa saling bertemu. i miss you, bii. 🤍`,
  },

  pesan: {
    title: 'To My Favorite Person, Ahmad Faqih',
    date: '18 Desember 2026',
    greeting: 'Aloww gantengkuuu, sayangkuuu, cintakuuu, duniakuuu! 💗',
    body: `Selamatt bertemu kembali di tanggal 18 yaaa, biiii…

Biii, terima kasih yaa sudah hadir dalam hidup aku. terima kasih karena sudah memilih aku untuk menjadi seseorang yang kamu sayang. terima kasih karena sudah memberikan aku kesempatan untuk mengenal kamu lebih jauh, mengenal segala sisi diri kamu, termasuk hal-hal yang mungkin ga semua orang tahu. terima kasih untuk segala hal yang kamu usahakan buat aku, terima kasih sudah memilih bertahan sama aku, terima kasih karena sudah sabar menghadapi segala tingkah dan mood aku wkwkwk, dan terima kasih karena sudah tetap berusaha hadir meskipun kita punya kesibukan masing-masing. aku benar-benar menghargai setiap waktu, perhatian, dan usaha yang kamu berikan buat aku, bii. mungkin ga semuanya selalu bisa aku ungkapkan, tapi aku harap kamu tahu kalau aku bersyukur banget punya kamu.

aku juga mau minta maaf ke kamu… maaf untuk segala kekurangan dari diri aku, bii. maaf karena aku belum bisa jadi pasangan yang kamu harapkan, maaf karena aku belum bisa jadi yang terbaik buat kamu. maaf kalau aku sering belum bisa menghargai perasaan kamu dengan baik, maaf karena aku sering bikin kamu kecewa, maaf kalau waktu yang selalu aku usahakan buat kamu masih terasa kurang, maaf kalau terkadang sikap aku bikin kamu lelah menghadapi aku. aku juga minta maaf kalau kehadiran aku justru lebih banyak membawa sedih daripada senang buat kamu. aku minta maaf yaa, bii…

tapi bii, di tengah semua kekurangan itu, satu hal yang ingin aku pastikan adalah aku masih ingin kamu. aku masih ingin hubungan ini, aku masih mau memperbaiki apa yang memang perlu diperbaiki, dan aku masih ingin kita tumbuh bersama.

bii, aku juga minta maaf kalau akhir-akhir ini komunikasi kita jelek banget. kita jadi sering berantem, bii… entah aku yang salah, atau kamu yang salah, terkadang rasanya ego kita selalu bertemu dengan ego. jujur, kemarin rasanya sedih banget kalau mengingat keadaan hubungan kita. kamu yang terasa dingin sama aku, atau aku yang akhirnya ikut bersikap cuek sama kamu. padahal aku ga pernah ingin kita jadi seperti itu. bahkan video TikTok yang kamu kirim juga sempat bikin aku sedih. maaf yaa aku belum sempat merespons video yang kamu kirim itu. aku ga tahu persis apa yang kamu rasakan saat mengirimnya, tapi aku berharap kalau memang ada hal yang ingin kamu sampaikan lewat video itu, kamu bisa mengatakannya langsung ke aku. aku ingin kita bisa saling terbuka, bii, bukan saling menyimpan perasaan sampai akhirnya kita sama-sama terluka. dan aku berharap kalau ada sikap kamu yang kemarin membuat aku sedih, semoga memang bukan sesuatu yang sengaja kamu lakukan yaa, bii.

biii, aku akan selalu mau terus sama kamu. kamu juga janji yaa, selalu mau terus sama aku? ayo kita tumbuh bareng-bareng, biiii… aku mau selalu jadi orang yang menemani proses kamu. aku mau jadi rumah buat kamu pulang, tempat kamu bisa bercerita tentang apa pun tanpa perlu takut dihakimi. aku mau selalu jadi orang yang terlibat dalam hari-hari kamu, ikut bahagia atas pencapaian kamu, mendengarkan cerita kamu, dan menemani kamu ketika keadaan sedang ga baik-baik saja.

aku mau terus sama kamu, bukan cuma untuk sekarang, tapi juga untuk waktu-waktu yang masih panjang di depan. aku akan selalu mendoakan kamu, bii. bahkan doa untuk kamu ga pernah ketinggalan setiap harinya. karena aku berharap, kalau suatu saat aku belum bisa berada di samping kamu, semoga doa-doa aku selalu menyertai dan menjaga langkah kamu. semoga Allah selalu memberikan kesehatan, kemudahan, kelancaran, dan banyak kebahagiaan untuk kamu. aku ingin melihat kamu berhasil meraih semua hal yang kamu impikan, dan aku berharap bisa menjadi salah satu orang yang ikut menyaksikan setiap proses dan keberhasilan kamu nanti.

sekali lagiii, happy fourth monthsary, sayanggggggg! terima kasih sudah menjadi bagian dari cerita aku sampai hari ini. semoga apa yang sedang kita usahakan hari ini bisa membawa kita menuju banyak hal baik di masa depan. semoga kita selalu diberi kesempatan untuk saling mengenal lebih dalam, saling memahami, saling menguatkan, dan terus menemukan alasan untuk memilih satu sama lain.

i love you, bii. bukan cuma untuk hari ini, bukan cuma ketika semuanya terasa mudah, tapi juga untuk setiap proses yang masih harus kita lalui bersama.

let's keep choosing each other, okay? i still want you, today, tomorrow, and in all the days that Allah allows us to share. 💗`,
    closing: 'With all my love,',
    signature: 'enaiii ♡',
  },

};
