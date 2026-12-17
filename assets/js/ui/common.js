// Utilitas bersama untuk semua halaman publik.
import { mountOrnaments } from './ornaments.js';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Buat elemen: el('p', { class: 'x', text: 'halo' }, child...) */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v; // hanya untuk SVG internal, bukan konten pengguna
    else if (k === 'style') node.style.cssText = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  children.flat().forEach((c) => c != null && node.append(c));
  return node;
}

/** Isi [data-bind="a.b.c"] dengan teks dari objek data (selalu textContent → aman). */
export function bindText(data, root = document) {
  root.querySelectorAll('[data-bind]').forEach((node) => {
    const val = node.dataset.bind.split('.').reduce((o, k) => o?.[k], data);
    if (val != null) node.textContent = val;
  });
}

/** Ubah teks multi-paragraf (dipisah baris kosong) menjadi elemen <p>. */
export function paragraphs(text, className) {
  return String(text || '')
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      const p = el('p', { class: className });
      t.split('\n').forEach((lineText, i) => { if (i) p.append(el('br')); p.append(lineText); });
      return p;
    });
}

/* ---------- Animasi muncul saat discroll ---------- */
let io;
export function reveal(nodes) {
  const list = nodes instanceof Element ? [nodes] : [...nodes];
  if (!('IntersectionObserver' in window) || reducedMotion()) {
    list.forEach((n) => n.classList.add('is-visible'));
    return;
  }
  io ??= new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  list.forEach((n) => io.observe(n));
}

/* ---------- Transisi keluar halaman ---------- */
export function leaveTo(href) {
  if (reducedMotion()) { location.href = href; return; }
  document.body.classList.add('is-leaving');
  setTimeout(() => { location.href = href; }, 360);
}

function interceptLinks() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    e.preventDefault();
    leaveTo(url.href);
  });
  // Saat kembali lewat tombol "back" browser (bfcache), tampilkan lagi halaman.
  window.addEventListener('pageshow', (e) => { if (e.persisted) document.body.classList.remove('is-leaving'); });
}

export function initPage() {
  mountOrnaments();
  interceptLinks();
  reveal(document.querySelectorAll('[data-reveal]'));
}
