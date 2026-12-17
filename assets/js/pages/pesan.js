// Halaman Pesan: amplop yang dibuka menjadi surat.
import { $, paragraphs, reducedMotion } from '../ui/common.js';
import { initGiftPage } from '../ui/gift-page.js';

const { pesan } = await initGiftPage('pesan');

$('#letter-body').replaceChildren(...paragraphs(pesan.body));

const wrap = $('#envelope-wrap');
const envelope = $('#envelope');
const letter = $('#letter');
const refold = $('#refold');
const fast = reducedMotion();

envelope.addEventListener('click', () => {
  if (envelope.classList.contains('is-open')) return;
  envelope.classList.add('is-open');
  setTimeout(() => wrap.classList.add('is-leaving'), fast ? 0 : 1300);
  setTimeout(() => {
    wrap.hidden = true;
    letter.hidden = false;
    refold.hidden = false;
    letter.scrollIntoView({ behavior: fast ? 'auto' : 'smooth', block: 'start' });
  }, fast ? 0 : 1850);
});

refold.addEventListener('click', () => {
  letter.hidden = true;
  refold.hidden = true;
  wrap.hidden = false;
  wrap.classList.remove('is-leaving');
  envelope.classList.remove('is-open');
  window.scrollTo({ top: 0, behavior: fast ? 'auto' : 'smooth' });
});
