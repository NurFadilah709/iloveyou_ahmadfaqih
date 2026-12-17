// Komponen UI dashboard: toast, dialog konfirmasi, field form, savebar.
import { el } from '../ui/common.js';
import { icons } from './icons.js';

/* ---------- Toast (notifikasi berhasil / gagal) ---------- */
export function toast(message, type = 'ok') {
  const box = document.getElementById('toasts');
  const t = el('div', { class: `toast toast--${type}`, role: type === 'err' ? 'alert' : 'status', html: type === 'err' ? icons.alert : icons.check },
    el('span', { text: message }));
  box.append(t);
  requestAnimationFrame(() => t.classList.add('is-in'));
  setTimeout(() => { t.classList.remove('is-in'); setTimeout(() => t.remove(), 400); }, type === 'err' ? 6000 : 3200);
}

/* ---------- Dialog konfirmasi ---------- */
export function confirmDialog({ title, message, okLabel = 'Ya, lanjutkan', danger = false }) {
  const dlg = document.getElementById('confirm');
  dlg.querySelector('.confirm__title').textContent = title;
  dlg.querySelector('.confirm__msg').textContent = message;
  const ok = dlg.querySelector('[value="ok"]');
  ok.textContent = okLabel;
  ok.classList.toggle('btn--danger', danger);
  return new Promise((resolve) => {
    dlg.returnValue = '';
    dlg.addEventListener('close', () => resolve(dlg.returnValue === 'ok'), { once: true });
    dlg.showModal();
  });
}

/* ---------- Akses nilai berdasarkan path "a.b.c" ---------- */
export const getPath = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);
export function setPath(obj, path, val) {
  const keys = path.split('.');
  let o = obj;
  keys.slice(0, -1).forEach((k) => { o[k] ??= {}; o = o[k]; });
  o[keys.at(-1)] = val;
}

/* ---------- Field form ---------- */
let fid = 0;
/**
 * type: text | textarea | number | checkbox | lines (array ↔ satu baris per item) | url
 */
export function field({ label, path, type = 'text', hint, rows = 3, max, placeholder, min }) {
  const id = `f${++fid}`;
  let input;
  if (type === 'textarea' || type === 'lines') {
    input = el('textarea', { id, rows, maxlength: max, placeholder });
  } else if (type === 'checkbox') {
    input = el('input', { id, type: 'checkbox' });
  } else {
    input = el('input', { id, type: type === 'url' ? 'url' : type, maxlength: max, placeholder, min, inputmode: type === 'number' ? 'numeric' : null });
  }
  input.dataset.path = path;
  input.dataset.type = type;

  if (type === 'checkbox') {
    return el('label', { class: 'check', for: id }, input, el('span', { class: 'check__box', 'aria-hidden': 'true', html: icons.check }), el('span', { class: 'check__label', text: label }));
  }
  return el('div', { class: 'field' },
    el('label', { class: 'field__label', for: id, text: label }),
    input,
    hint ? el('p', { class: 'field__hint', text: hint }) : null);
}

/** Isi semua input [data-path] di dalam root dari objek data. */
export function fillFields(root, data) {
  root.querySelectorAll('[data-path]').forEach((inp) => {
    const v = getPath(data, inp.dataset.path);
    switch (inp.dataset.type) {
      case 'checkbox': inp.checked = v !== false; break;
      case 'lines': inp.value = Array.isArray(v) ? v.join('\n') : (v || ''); break;
      default: inp.value = v ?? '';
    }
  });
}

/** Ambil nilai semua input [data-path] dan tulis ke salinan objek data. */
export function readFields(root, data) {
  const out = structuredClone(data);
  root.querySelectorAll('[data-path]').forEach((inp) => {
    let v;
    switch (inp.dataset.type) {
      case 'checkbox': v = inp.checked; break;
      case 'number': v = inp.value === '' ? null : Number(inp.value); break;
      case 'lines': v = inp.value.split('\n').map((s) => s.trim()).filter(Boolean); break;
      default: v = inp.value.trim();
    }
    setPath(out, inp.dataset.path, v);
  });
  return out;
}

/** Kartu pengelompok (fieldset bergaya kertas). */
export function group(title, desc, ...children) {
  return el('section', { class: 'card' },
    el('header', { class: 'card__head' },
      el('h2', { class: 'card__title', text: title }),
      desc ? el('p', { class: 'card__desc', text: desc }) : null),
    el('div', { class: 'card__body' }, ...children));
}

/* ---------- Status "belum disimpan" + tombol SIMPAN ---------- */
export const dirtyState = { dirty: false };
window.addEventListener('beforeunload', (e) => { if (dirtyState.dirty) { e.preventDefault(); e.returnValue = ''; } });

export function savebar(onSave) {
  const state = el('span', { class: 'savebar__state', text: 'Semua perubahan tersimpan' });
  const btn = el('button', { type: 'button', class: 'btn btn--primary savebar__btn', html: icons.check }, 'Simpan');
  const bar = el('div', { class: 'savebar' }, state, btn);

  const api = {
    el: bar,
    markDirty() {
      dirtyState.dirty = true;
      bar.classList.add('is-dirty');
      state.textContent = 'Ada perubahan yang belum disimpan';
    },
    markClean() {
      dirtyState.dirty = false;
      bar.classList.remove('is-dirty');
      state.textContent = 'Semua perubahan tersimpan';
    },
  };
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    bar.classList.add('is-saving');
    state.textContent = 'Menyimpan…';
    try {
      await onSave();
      api.markClean();
      toast('Perubahan berhasil disimpan.');
    } catch (err) {
      state.textContent = 'Gagal menyimpan — coba lagi';
      toast(`Gagal menyimpan: ${err.friendly || err.message || err}`, 'err');
    } finally {
      btn.disabled = false;
      bar.classList.remove('is-saving');
    }
  });
  return api;
}

/** Tandai savebar "kotor" saat ada input di dalam root. */
export function trackChanges(root, bar) {
  root.addEventListener('input', () => bar.markDirty());
  root.addEventListener('change', () => bar.markDirty());
}

/** Format waktu "8 Des 2026, 14.05" */
export function formatTime(iso) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  } catch { return iso; }
}
