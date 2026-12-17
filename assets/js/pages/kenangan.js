// Halaman Kenangan Foto: galeri scrapbook berbentuk linimasa.
import { el, reveal, $ } from '../ui/common.js';
import { icons } from '../ui/ornaments.js';
import { openLightbox } from '../ui/lightbox.js';
import { initGiftPage } from '../ui/gift-page.js';
import { assetUrl } from '../data/content.js';

const { kenangan } = await initGiftPage('kenangan');
const book = $('#scrapbook');
const list = (kenangan.items || []).filter((k) => k.src);
const tilts = [-2.2, 1.8, -1.2, 2.4, -1.8];
const tapes = ['washi', 'washi washi--dots', 'washi washi--solid', 'washi washi--navy', 'washi washi--dots'];

if (!list.length) {
  book.append(el('p', { class: 'empty-note', text: 'Belum ada kenangan di sini.' }));
} else {
  const items = list.map((k) => ({ src: assetUrl(k.src), caption: k.caption }));
  book.replaceChildren(...list.map((k, i) => {
    const photo = el('button', {
      type: 'button',
      class: 'memory__photo',
      'aria-label': `Lihat kenangan ${i + 1}`,
      onclick: () => openLightbox(items, i, photo),
    },
      el('span', { class: tapes[i % tapes.length], style: `--tape:${i % 2 ? 4 : -4}deg`, 'aria-hidden': 'true' }),
      i % 3 === 1 ? el('span', { class: 'washi washi--corner washi--solid', 'aria-hidden': 'true' }) : null,
      el('img', { src: items[i].src, alt: k.caption || `Kenangan ${i + 1}`, loading: i < 2 ? 'eager' : 'lazy', decoding: 'async' }),
    );
    return el('article', { class: 'memory', style: `--tilt:${tilts[i % tilts.length]}deg`, 'data-reveal': true },
      el('span', { class: 'memory__dot', html: icons.heart, 'aria-hidden': 'true' }),
      photo,
      el('div', { class: 'memory__note' },
        el('span', { class: 'memory__no', text: String(i + 1).padStart(2, '0'), 'aria-hidden': 'true' }),
        k.date ? el('p', { class: 'kicker memory__date', text: k.date }) : null,
        el('p', { class: 'memory__caption', text: k.caption || '' }),
      ),
    );
  }));
  reveal(book.children);
}
