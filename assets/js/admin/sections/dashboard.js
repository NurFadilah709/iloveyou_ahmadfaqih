// Bagian dashboard: ringkasan konten.
import { el } from '../../ui/common.js';
import { icons } from '../icons.js';
import { siteUrl } from '../../data/content.js';
import { formatTime } from '../ui.js';

export async function dashboard(root, ctx) {
  const { content, photos } = await ctx.backend.loadAll();
  const updated = Object.fromEntries(content.map((r) => [r.slug, r.updated_at]));
  const fotoCount = photos.filter((p) => p.album === 'foto').length;
  const kenanganCount = photos.filter((p) => p.album === 'kenangan').length;
  const latest = (album) => photos.filter((p) => p.album === album).map((p) => p.updated_at || p.created_at).sort().at(-1);
  const lagu = ctx.content.lagu;
  const visible = Object.values(ctx.content.settings.sections || {}).filter((s) => s.visible !== false).length;

  const stat = (route, icon, label, value, note) => el('a', { class: 'stat', href: `#/${route}` },
    el('span', { class: 'stat__icon', html: icons[icon] }),
    el('span', { class: 'stat__label', text: label }),
    el('strong', { class: 'stat__value', text: value }),
    el('span', { class: 'stat__note', text: note }));

  root.replaceChildren(
    el('header', { class: 'section-head' },
      el('div', {},
        el('p', { class: 'kicker', text: 'ringkasan' }),
        el('h1', { class: 'section-head__title', text: 'Halo, admin' }),
        el('p', { class: 'section-head__intro', text: 'Semua isi website hadiah bisa diatur dari sini. Perubahan langsung tampil di website setelah disimpan.' })),
      el('a', { class: 'btn btn--ghost btn--sm', href: siteUrl('index.html'), target: '_blank', rel: 'noopener', html: icons.external }, 'Buka website')),

    el('div', { class: 'stats' },
      stat('foto', 'camera', 'Foto', String(fotoCount), `diubah ${formatTime(latest('foto') || updated.foto)}`),
      stat('kenangan', 'memories', 'Kenangan', String(kenanganCount), `diubah ${formatTime(latest('kenangan') || updated.kenangan)}`),
      stat('lagu', 'vinyl', 'Lagu', lagu.title || '—', lagu.artist || ''),
      stat('pesan', 'letter', 'Pesan', ctx.content.pesan.title || '—', `diubah ${formatTime(updated.pesan)}`),
      stat('bunga', 'bouquet', 'Bunga', ctx.content.bunga.title || '—', `diubah ${formatTime(updated.bunga)}`),
      stat('pengaturan', 'settings', 'Hadiah tampil', `${visible} dari 5`, `diubah ${formatTime(updated.settings)}`)),

    el('section', { class: 'card card--tips' },
      el('header', { class: 'card__head' }, el('h2', { class: 'card__title', text: 'Cara mengedit' })),
      el('ol', { class: 'steps' },
        el('li', {}, 'Pilih bagian di menu (Foto, Bunga, Lagu, …).'),
        el('li', {}, 'Ganti teks atau foto.'),
        el('li', {}, 'Tekan tombol SIMPAN di bagian bawah.'),
        el('li', {}, 'Buka website — perubahan sudah tampil (muat ulang halaman bila perlu).'))),

    ctx.backend.mode === 'demo'
      ? el('p', { class: 'notice' }, el('span', { html: icons.alert }), 'Mode demo lokal: data hanya tersimpan di browser ini dan belum terhubung ke Supabase.')
      : el('p', { class: 'notice notice--soft' }, el('span', { html: icons.heartLine }), 'Paket gratis Supabase: penyimpanan file 1 GB, database 500 MB. Foto otomatis dikompres agar hemat.'),
  );
}
