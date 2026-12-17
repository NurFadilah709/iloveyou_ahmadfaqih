-- =====================================================================
-- ISI AWAL (placeholder) — jalankan SETELAH setup.sql
-- Aman dijalankan ulang: tidak menimpa konten yang sudah kamu edit.
-- File ini dibuat otomatis oleh tools/make-seed.mjs
-- =====================================================================

insert into public.site_content (slug, data) values ('settings', $json${
  "siteTitle": "[Judul Website]",
  "opening": {
    "kicker": "[teks kecil pembuka]",
    "question": "udah siap dengan kejutan dari aku?",
    "yesLabel": "siappp sayanggg",
    "noLabel": "gamau, males",
    "noResponses": [
      "🥺 Kooo gituuuu? Sedih aku...",
      "Yahhh, masa gamau sih? 🥺",
      "Aku udah siapin kejutan spesial loh...",
      "Plisss, jangan bikin aku sedih 🥹"
    ],
    "maxRefusals": 6,
    "footnote": "[tanggal / catatan kecil]"
  },
  "menu": {
    "kicker": "[kicker menu]",
    "title": "[Judul Halaman Menu]",
    "subtitle": "[deskripsi singkat untuk halaman menu hadiah]"
  },
  "sections": {
    "foto": {
      "visible": true,
      "desc": "[deskripsi singkat hadiah foto]"
    },
    "bunga": {
      "visible": true,
      "desc": "[deskripsi singkat hadiah bunga]"
    },
    "lagu": {
      "visible": true,
      "desc": "[deskripsi singkat hadiah lagu]"
    },
    "pesan": {
      "visible": true,
      "desc": "[deskripsi singkat hadiah pesan]"
    },
    "kenangan": {
      "visible": true,
      "desc": "[deskripsi singkat kenangan foto]"
    }
  },
  "footer": "[teks kecil di bagian bawah]"
}$json$::jsonb)
on conflict (slug) do nothing;

insert into public.site_content (slug, data) values ('foto', $json${
  "title": "[Judul Halaman Foto]",
  "subtitle": "[subjudul halaman foto]"
}$json$::jsonb)
on conflict (slug) do nothing;

insert into public.site_content (slug, data) values ('kenangan', $json${
  "title": "[Judul Halaman Kenangan]",
  "subtitle": "[subjudul halaman kenangan]"
}$json$::jsonb)
on conflict (slug) do nothing;

insert into public.site_content (slug, data) values ('bunga', $json${
  "imagePath": "",
  "title": "[Judul Halaman Bunga]",
  "description": "[deskripsi / pesan singkat yang menyertai bunga]",
  "tagTo": "[untuk siapa]",
  "tagFrom": "[dari siapa]",
  "imageUrl": ""
}$json$::jsonb)
on conflict (slug) do nothing;

insert into public.site_content (slug, data) values ('lagu', $json${
  "coverPath": "",
  "audioPath": "",
  "subtitle": "[subjudul halaman lagu]",
  "title": "[Judul Lagu]",
  "artist": "[Nama Penyanyi]",
  "coverUrl": "assets/img/placeholder/cover.svg",
  "audioUrl": "assets/audio/placeholder-melody.wav",
  "note": "[catatan tentang lagu ini]"
}$json$::jsonb)
on conflict (slug) do nothing;

insert into public.site_content (slug, data) values ('pesan', $json${
  "title": "[Judul Surat]",
  "date": "[tanggal]",
  "greeting": "[sapaan pembuka],",
  "body": "[paragraf pertama isi pesan]\n\n[paragraf kedua isi pesan]\n\n[paragraf ketiga isi pesan]",
  "closing": "[kalimat penutup],",
  "signature": "[nama pengirim]"
}$json$::jsonb)
on conflict (slug) do nothing;

-- foto placeholder album "foto" (hanya jika album masih kosong)
insert into public.photos (album, image_url, caption, date_label, position)
select * from (values
  ('foto', 'assets/img/placeholder/foto-1.svg', '[caption foto 1]', '', 0),
  ('foto', 'assets/img/placeholder/foto-2.svg', '[caption foto 2]', '', 1),
  ('foto', 'assets/img/placeholder/foto-3.svg', '[caption foto 3]', '', 2),
  ('foto', 'assets/img/placeholder/foto-4.svg', '[caption foto 4]', '', 3),
  ('foto', 'assets/img/placeholder/foto-5.svg', '[caption foto 5]', '', 4),
  ('foto', 'assets/img/placeholder/foto-6.svg', '[caption foto 6]', '', 5)
) as v(album, image_url, caption, date_label, position)
where not exists (select 1 from public.photos where album = 'foto');

-- foto placeholder album "kenangan" (hanya jika album masih kosong)
insert into public.photos (album, image_url, caption, date_label, position)
select * from (values
  ('kenangan', 'assets/img/placeholder/kenangan-1.svg', '[caption kenangan 1]', '[tanggal]', 0),
  ('kenangan', 'assets/img/placeholder/kenangan-2.svg', '[caption kenangan 2]', '[tanggal]', 1),
  ('kenangan', 'assets/img/placeholder/kenangan-3.svg', '[caption kenangan 3]', '[tanggal]', 2),
  ('kenangan', 'assets/img/placeholder/kenangan-4.svg', '[caption kenangan 4]', '[tanggal]', 3),
  ('kenangan', 'assets/img/placeholder/kenangan-5.svg', '[caption kenangan 5]', '[tanggal]', 4)
) as v(album, image_url, caption, date_label, position)
where not exists (select 1 from public.photos where album = 'kenangan');

