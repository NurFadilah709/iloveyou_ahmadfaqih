// Halaman Foto: polaroid yang digantung dengan jepit.
import { el, reveal, $ } from '../ui/common.js';
import { clip } from '../ui/ornaments.js';
import { openLightbox } from '../ui/lightbox.js';
import { initGiftPage } from '../ui/gift-page.js';
import { assetUrl } from '../data/content.js';

const { foto } = await initGiftPage('foto');
const wall = $('#photo-wall');
const photos = (foto.photos || []).filter((p) => p.src);
const tilts = [-3, 2.2, -1.4, 3, -2.4, 1.6, -2, 2.6];

if (!photos.length) {
  wall.append(el('p', { class: 'empty-note', text: 'Belum ada foto di sini.' }));
} else {
  const items = photos.map((p) => ({ src: assetUrl(p.src), caption: p.caption }));
  wall.replaceChildren(...photos.map((p, i) => {
    const card = el('button', {
      type: 'button',
      class: 'polaroid',
      'aria-label': `Lihat foto ${i + 1}${p.caption ? `: ${p.caption}` : ''}`,
      style: `--tilt:${tilts[i % tilts.length]}deg;--sway-delay:${(-i * .9).toFixed(1)}s;--reveal-delay:${((i % 4) * .08).toFixed(2)}s`,
      'data-reveal': true,
      onclick: () => openLightbox(items, i, card),
    },
      el('span', { class: 'polaroid__body' },
        el('span', { class: 'polaroid__clip', html: clip() }),
        el('img', { class: 'polaroid__img', src: items[i].src, alt: p.caption || `Foto ${i + 1}`, loading: i < 4 ? 'eager' : 'lazy', decoding: 'async' }),
        el('span', { class: 'polaroid__cap', text: p.caption || '' }),
      ),
    );
    return card;
  }));
  reveal(wall.children);
}
