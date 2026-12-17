// Halaman pembuka: pertanyaan + tombol "siap" & tombol "gamau" yang suka kabur.
import { initPage, bindText, reducedMotion, $ } from '../ui/common.js';
import { icons } from '../ui/ornaments.js';
import { loadContent, siteUrl } from '../data/content.js';

initPage();
const content = await loadContent();
const { opening } = content.settings;
document.title = content.settings.siteTitle;
bindText(content);
document.body.classList.remove('is-loading');

/* ---------- Hati melayang ---------- */
const sky = $('.sky');
const colors = ['#b7d0e8', '#9dbbdc', '#7d98b8', '#dbe8f4'];
const total = window.innerWidth < 600 ? 9 : 14;
for (let i = 0; i < total; i++) {
  const s = document.createElement('span');
  s.innerHTML = icons.heart;
  s.style.cssText = [
    `--x:${(Math.random() * 96).toFixed(1)}%`,
    `--s:${(10 + Math.random() * 14).toFixed(0)}px`,
    `--c:${colors[i % colors.length]}`,
    `--o:${(.35 + Math.random() * .4).toFixed(2)}`,
    `--dur:${(16 + Math.random() * 14).toFixed(1)}s`,
    `--delay:${(-Math.random() * 26).toFixed(1)}s`,
    `--sway:${(Math.random() * 60 - 30).toFixed(0)}px`,
  ].join(';');
  sky.append(s);
}

/* ---------- Tombol ---------- */
const yes = $('#btn-yes');
const no = $('#btn-no');
const slot = $('#no-slot');
const response = $('#response'); // untuk pembaca layar
const bubble = $('#sad-bubble');
const bubbleText = $('#sad-bubble-text');
const replies = opening.noResponses?.length ? opening.noResponses : ['…'];
const maxRefusals = opening.maxRefusals || 6;
let refusals = 0;
let lastMove = 0;
let lastReply = -1;
let hideTimer;

/** Pilih kalimat acak, tidak sama dengan kalimat sebelumnya. */
function pickReply() {
  let i = Math.floor(Math.random() * replies.length);
  if (replies.length > 1 && i === lastReply) i = (i + 1 + Math.floor(Math.random() * (replies.length - 1))) % replies.length;
  lastReply = i;
  return replies[i];
}

/** Hitung posisi gelembung di atas tombol (atau di bawah bila mepet atas layar). */
function bubbleRect(x, y, bw, bh) {
  const W = bubble.offsetWidth, H = bubble.offsetHeight, pad = 12, gap = 14;
  const bx = Math.min(Math.max(x + bw / 2 - W / 2, pad), window.innerWidth - W - pad);
  let by = y - H - gap, below = false;
  if (by < pad) { by = y + bh + gap; below = true; }
  return { bx, by, W, H, below, tail: Math.min(Math.max(x + bw / 2 - bx, 24), W - 24) };
}

function showBubble(text, rect) {
  clearTimeout(hideTimer);
  bubble.classList.toggle('is-below', rect.below);
  bubble.style.setProperty('--bx', `${rect.bx}px`);
  bubble.style.setProperty('--by', `${rect.by}px`);
  bubble.style.setProperty('--tail', `${rect.tail}px`);
  if (!bubble.classList.contains('is-shown')) {
    // muncul pertama kali: langsung di posisi, tanpa "meluncur" dari pojok
    bubble.style.transition = 'none';
    bubble.getBoundingClientRect();
    bubble.style.transition = '';
  }
  bubble.classList.add('is-shown');
  bubble.classList.remove('is-pop');
  void bubble.offsetWidth; // ulang animasi "bounce"
  bubble.classList.add('is-pop');
  response.textContent = text;
}

const overlaps = (a, b, m = 10) =>
  a.left < b.right + m && a.right > b.left - m && a.top < b.bottom + m && a.bottom > b.top - m;

function escape() {
  const now = performance.now();
  if (now - lastMove < 250) return; // cegah gerakan beruntun
  lastMove = now;

  // Pindahkan tombol ke <body> agar posisinya relatif ke layar
  if (!no.classList.contains('is-escaping')) {
    const r = no.getBoundingClientRect();
    slot.style.width = `${r.width}px`;
    no.style.setProperty('--x', `${r.left}px`);
    no.style.setProperty('--y', `${r.top}px`);
    no.classList.add('is-escaping');
    document.body.append(no);
    no.getBoundingClientRect(); // terapkan posisi awal sebelum animasi
  }

  refusals++;
  const last = refusals >= maxRefusals;
  yes.style.setProperty('--grow', Math.min(1 + refusals * .08, 1.4).toFixed(2));

  // Isi teks dulu agar ukuran gelembung bisa diukur
  const text = pickReply();
  bubbleText.textContent = text;

  // Cari posisi acak: tombol & gelembungnya tidak menutupi tombol "siap"
  const vw = window.innerWidth, vh = window.innerHeight;
  const bw = no.offsetWidth, bh = no.offsetHeight, pad = 16;
  const y0 = yes.getBoundingClientRect();
  let x = pad, y = pad, rect;
  for (let t = 0; t < 40; t++) {
    x = pad + Math.random() * Math.max(1, vw - bw - pad * 2);
    y = pad + Math.random() * Math.max(1, vh - bh - pad * 2);
    rect = bubbleRect(x, y, bw, bh);
    const btnBox = { left: x, top: y, right: x + bw, bottom: y + bh };
    const bubBox = { left: rect.bx, top: rect.by, right: rect.bx + rect.W, bottom: rect.by + rect.H };
    const fits = rect.by + rect.H <= vh - 8;
    if (fits && !overlaps(btnBox, y0, 24) && !overlaps(bubBox, y0, 8)) break;
  }
  no.style.setProperty('--x', `${x}px`);
  no.style.setProperty('--y', `${y}px`);
  no.style.setProperty('--r', `${(Math.random() * 12 - 6).toFixed(1)}deg`);
  showBubble(text, rect);

  if (last) {
    // Tombol menyerah dan menghilang dengan anggun; gelembung ikut pamit
    setTimeout(() => {
      no.classList.add('is-gone');
      no.setAttribute('aria-hidden', 'true');
      no.tabIndex = -1;
      slot.style.display = 'none';
      yes.focus({ preventScroll: true });
    }, 900);
    hideTimer = setTimeout(() => bubble.classList.remove('is-shown'), 2600);
  }
}

// Mouse: kabur saat didekati. Sentuh/klik/keyboard: kabur saat ditekan.
no.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') escape(); });
no.addEventListener('click', (e) => { e.preventDefault(); escape(); });

yes.addEventListener('click', () => {
  const r = yes.getBoundingClientRect();
  const curtain = $('#curtain');
  curtain.style.setProperty('--cx', `${r.left + r.width / 2}px`);
  curtain.style.setProperty('--cy', `${r.top + r.height / 2}px`);
  curtain.classList.add('is-open');
  yes.disabled = true;
  setTimeout(() => { location.href = siteUrl('menu.html'); }, reducedMotion() ? 50 : 1500);
});

// Kalau kembali ke halaman ini via tombol back, tutup lagi tirainya.
window.addEventListener('pageshow', (e) => {
  if (e.persisted) { $('#curtain').classList.remove('is-open'); yes.disabled = false; }
});
