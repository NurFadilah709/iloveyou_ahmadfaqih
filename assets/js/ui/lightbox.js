// Pratinjau foto layar penuh (bisa geser di HP, panah di keyboard).
import { icons } from './ornaments.js';
import { reducedMotion } from './common.js';

let box, img, cap, count, prevBtn, nextBtn, opener;
let items = [];
let index = 0;

function build() {
  box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Pratinjau foto');
  box.innerHTML = `
    <button class="lightbox__close" type="button" aria-label="Tutup">${icons.close}</button>
    <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Foto sebelumnya">${icons.chevronLeft}</button>
    <figure class="lightbox__figure">
      <div class="lightbox__frame"><img alt=""></div>
      <figcaption class="lightbox__caption"></figcaption>
      <p class="lightbox__count"></p>
    </figure>
    <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Foto berikutnya">${icons.chevronRight}</button>`;
  document.body.append(box);
  img = box.querySelector('img');
  cap = box.querySelector('.lightbox__caption');
  count = box.querySelector('.lightbox__count');
  prevBtn = box.querySelector('.lightbox__nav--prev');
  nextBtn = box.querySelector('.lightbox__nav--next');

  box.querySelector('.lightbox__close').addEventListener('click', close);
  prevBtn.addEventListener('click', () => show(index - 1));
  nextBtn.addEventListener('click', () => show(index + 1));
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  document.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });

  // Geser (swipe) di HP
  let x0 = null;
  box.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  box.addEventListener('pointerup', (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50 && items.length > 1) show(index + (dx < 0 ? 1 : -1));
  });
}

function show(i) {
  index = (i + items.length) % items.length;
  const it = items[index];
  img.src = it.src;
  img.alt = it.caption || 'Foto';
  cap.textContent = it.caption || '';
  cap.hidden = !it.caption;
  count.textContent = items.length > 1 ? `${index + 1} / ${items.length}` : '';
  prevBtn.hidden = nextBtn.hidden = items.length < 2;
}

export function openLightbox(list, i = 0, from = document.activeElement) {
  if (!box) build();
  items = list;
  opener = from;
  show(i);
  box.hidden = false;
  document.documentElement.style.overflow = 'hidden';
  requestAnimationFrame(() => box.classList.add('is-open'));
  box.querySelector('.lightbox__close').focus();
}

function close() {
  box.classList.remove('is-open');
  document.documentElement.style.overflow = '';
  setTimeout(() => { box.hidden = true; opener?.focus?.(); }, reducedMotion() ? 0 : 300);
}
