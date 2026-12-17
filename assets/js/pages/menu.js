// Halaman menu: lima kartu hadiah.
import { initPage, bindText, el, reveal, $ } from '../ui/common.js';
import { icons } from '../ui/ornaments.js';
import { loadContent, siteUrl } from '../data/content.js';
import { visibleGifts } from '../data/gifts.js';

initPage();
const content = await loadContent();
const { settings } = content;
document.title = `${settings.menu.title} · ${settings.siteTitle}`;
bindText(content);

const tilts = ['-1.6deg', '1.2deg', '-.8deg', '1.5deg', '-1.2deg'];
const tapes = ['washi', 'washi washi--dots', '', 'washi washi--solid', 'washi'];

const grid = $('#gift-grid');
grid.replaceChildren(...visibleGifts(settings).map((g, i) => {
  const card = el('a', {
    class: `gift-card gift-card--${g.tone}`,
    href: siteUrl(g.href),
    style: `--tilt:${tilts[i % tilts.length]};--reveal-delay:${(i * .09).toFixed(2)}s;--tape-tilt:${i % 2 ? '4deg' : '-3deg'}`,
    'data-reveal': true,
  },
    tapes[i] ? el('span', { class: tapes[i], 'aria-hidden': 'true' }) : null,
    el('div', { class: 'gift-card__top' },
      el('span', { class: 'gift-card__no', text: `No. ${g.no}` }),
      el('span', { class: 'gift-card__heart', html: icons.heart }),
    ),
    el('div', { class: 'gift-card__art', html: icons[g.icon] }),
    el('h2', { class: 'gift-card__title', text: g.label }),
    el('p', { class: 'gift-card__desc', text: settings.sections?.[g.key]?.desc || '' }),
    el('span', { class: 'gift-card__cta', html: icons.arrowRight }, 'buka hadiah'),
  );
  // ikon panah setelah teks
  card.querySelector('.gift-card__cta').append(card.querySelector('.gift-card__cta svg'));
  return card;
}));
reveal(grid.children);
document.body.classList.remove('is-loading');
