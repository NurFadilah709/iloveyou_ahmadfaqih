// Kerangka bersama untuk lima halaman detail hadiah.
import { initPage, el, bindText } from './common.js';
import { icons } from './ornaments.js';
import { loadContent, siteUrl } from '../data/content.js';
import { GIFTS, visibleGifts } from '../data/gifts.js';

/**
 * Siapkan halaman detail: ornamen, judul tab, navigasi bawah.
 * Mengembalikan seluruh konten agar halaman bisa merender bagiannya.
 */
export async function initGiftPage(key) {
  document.body.classList.add('is-loading');
  initPage();
  const content = await loadContent();
  const gift = GIFTS.find((g) => g.key === key);

  document.title = `${gift.label} · ${content.settings.siteTitle}`;
  bindText(content);
  renderGiftNav(key, content.settings);
  document.body.classList.remove('is-loading');
  return content;
}

function renderGiftNav(key, settings) {
  const nav = document.querySelector('[data-gift-nav]');
  if (!nav) return;
  const list = visibleGifts(settings);
  const i = list.findIndex((g) => g.key === key);
  const next = list[(i + 1) % list.length];

  nav.replaceChildren(
    el('a', { class: 'btn btn--ghost', href: siteUrl('menu.html'), html: icons.arrowLeft }, 'kembali ke menu hadiah'),
  );
  if (next && next.key !== key) {
    nav.append(el('a', { class: 'btn btn--primary', href: siteUrl(next.href) }, `selanjutnya: ${next.label}`, el('span', { html: icons.arrowRight, style: 'display:contents' })));
  }
}
