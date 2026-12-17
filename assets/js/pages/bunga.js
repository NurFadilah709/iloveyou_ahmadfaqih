// Halaman Bunga: buket ilustrasi (atau gambar dari admin) + kartu label.
import { el, $, reducedMotion } from '../ui/common.js';
import { bouquetSVG } from '../ui/bouquet.js';
import { initGiftPage } from '../ui/gift-page.js';
import { assetUrl } from '../data/content.js';

const { bunga } = await initGiftPage('bunga');
const holder = $('#bouquet');

function render() {
  if (bunga.imageUrl) {
    holder.replaceChildren(el('img', { class: 'bouquet__img', src: assetUrl(bunga.imageUrl), alt: bunga.title || 'Buket bunga' }));
  } else {
    holder.innerHTML = bouquetSVG();
  }
}
render();

$('#replay').addEventListener('click', () => {
  // Hapus lalu render ulang agar animasi mekar terulang
  holder.classList.add('is-replay');
  void holder.offsetWidth;
  holder.classList.remove('is-replay');
  render();
});

/* Kelopak jatuh perlahan */
if (!reducedMotion()) {
  const box = $('.petals');
  const colors = ['#b7d0e8', '#dbe8f4', '#9dbbdc', '#c9dcef'];
  const n = window.innerWidth < 600 ? 8 : 14;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.cssText = `--x:${(Math.random() * 100).toFixed(1)}%;--s:${(8 + Math.random() * 8).toFixed(0)}px;--c:${colors[i % 4]};--dur:${(11 + Math.random() * 9).toFixed(1)}s;--delay:${(-Math.random() * 20).toFixed(1)}s;--sway:${(Math.random() * 120 - 60).toFixed(0)}px`;
    box.append(p);
  }
}
