// Membuat supabase/seed.sql dari konten placeholder (assets/js/data/placeholder.js).
// Jalankan: node tools/make-seed.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { placeholderContent as P } from '../assets/js/data/placeholder.js';
import { toRows } from '../assets/js/data/shape.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { content, photos } = toRows(P);

const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;
const json = (o) => `$json$${JSON.stringify(o, null, 2)}$json$::jsonb`;

let sql = `-- =====================================================================
-- ISI AWAL (placeholder) — jalankan SETELAH setup.sql
-- Aman dijalankan ulang: tidak menimpa konten yang sudah kamu edit.
-- File ini dibuat otomatis oleh tools/make-seed.mjs
-- =====================================================================

`;
for (const [slug, data] of Object.entries(content)) {
  sql += `insert into public.site_content (slug, data) values (${lit(slug)}, ${json(data)})\non conflict (slug) do nothing;\n\n`;
}
for (const album of ['foto', 'kenangan']) {
  const rows = photos.filter((p) => p.album === album);
  sql += `-- foto placeholder album "${album}" (hanya jika album masih kosong)\n`;
  sql += `insert into public.photos (album, image_url, caption, date_label, position)\nselect * from (values\n`;
  sql += rows.map((r) => `  (${lit(r.album)}, ${lit(r.image_url)}, ${lit(r.caption)}, ${lit(r.date_label)}, ${r.position})`).join(',\n');
  sql += `\n) as v(album, image_url, caption, date_label, position)\nwhere not exists (select 1 from public.photos where album = ${lit(album)});\n\n`;
}
writeFileSync(join(root, 'supabase', 'seed.sql'), sql);
console.log('OK: supabase/seed.sql dibuat');
