// Pembuat bagian dashboard berbasis formulir (Bunga, Lagu, Pesan, Pengaturan).
// Teks disimpan ke tabel site_content; file diunggah ke Storage saat SIMPAN.
import { el } from '../../ui/common.js';
import { icons } from '../icons.js';
import { assetUrl, siteUrl } from '../../data/content.js';
import { friendlyError } from '../../data/backend.js';
import { fillFields, readFields, savebar, trackChanges, toast, getPath, setPath } from '../ui.js';
import { prepareImage, checkAudio, formatSize, FileError } from '../media.js';

/**
 * Pemilih gambar/audio. Perubahan baru dikirim ke server saat SIMPAN.
 * @param {object} o
 * @param {'image'|'audio'} o.kind
 */
export function mediaPicker({ kind, label, hint, url, defaultUrl = '', defaultNote, imageOpts, allowLink = false, onChange }) {
  const st = { url, file: null, link: '', reset: false };
  const preview = el('div', { class: `media__preview media__preview--${kind}` });
  const meta = el('p', { class: 'media__meta' });
  const input = el('input', { type: 'file', class: 'sr-only', accept: kind === 'image' ? 'image/*' : 'audio/*,.mp3,.m4a,.wav,.ogg' });
  const pick = el('label', { class: 'btn btn--ghost btn--sm', html: icons.upload }, input, kind === 'image' ? 'Pilih gambar' : 'Pilih file audio');
  const resetBtn = el('button', { type: 'button', class: 'btn btn--ghost btn--sm', html: icons.replay }, 'Kembalikan bawaan');
  const linkInput = allowLink ? el('input', { type: 'url', class: 'media__link', placeholder: 'atau tempel link langsung ke file .mp3 (opsional)' }) : null;

  function current() {
    if (st.file) return URL.createObjectURL(st.file);
    if (st.link) return st.link;
    if (st.reset) return defaultUrl;
    return st.url || defaultUrl;
  }
  function draw() {
    const src = current();
    preview.replaceChildren();
    if (kind === 'image') {
      if (src) preview.append(el('img', { src: assetUrl(src), alt: '' }));
      else preview.append(el('p', { class: 'media__empty', text: defaultNote || 'Belum ada gambar' }));
    } else {
      preview.append(el('span', { class: 'media__icon', html: icons.music }));
      if (src) preview.append(el('audio', { src: assetUrl(src), controls: true, preload: 'metadata' }));
    }
    const usingDefault = !st.file && !st.link && (st.reset || !st.url);
    meta.textContent = st.file ? `File baru: ${st.file.name} (${formatSize(st.file.size)}) — tersimpan setelah klik SIMPAN`
      : st.link ? 'Link baru — tersimpan setelah klik SIMPAN'
      : usingDefault ? (defaultNote || 'Memakai isi bawaan')
      : 'File saat ini';
    resetBtn.hidden = usingDefault;
  }

  input.addEventListener('change', async () => {
    const f = input.files[0];
    input.value = '';
    if (!f) return;
    try {
      st.file = kind === 'image' ? await prepareImage(f, imageOpts) : checkAudio(f);
      st.link = ''; if (linkInput) linkInput.value = '';
      st.reset = false;
      draw(); onChange?.();
    } catch (err) {
      toast(err instanceof FileError ? err.message : `File tidak bisa dipakai: ${err.message}`, 'err');
    }
  });
  resetBtn.addEventListener('click', () => { st.file = null; st.link = ''; st.reset = true; if (linkInput) linkInput.value = ''; draw(); onChange?.(); });
  linkInput?.addEventListener('change', () => {
    const v = linkInput.value.trim();
    if (v && !/^https:\/\//i.test(v)) { toast('Link harus diawali https://', 'err'); return; }
    st.link = v; if (v) { st.file = null; st.reset = false; }
    draw(); onChange?.();
  });

  draw();
  const node = el('div', { class: 'media' },
    el('p', { class: 'field__label', text: label }),
    preview, meta,
    el('div', { class: 'media__actions' }, pick, resetBtn),
    linkInput,
    hint ? el('p', { class: 'field__hint', text: hint }) : null);

  return {
    el: node,
    state: st,
    /** Setelah sukses simpan: jadikan nilai baru sebagai nilai sekarang. */
    commit(newUrl) { st.url = newUrl; st.file = null; st.link = ''; st.reset = false; draw(); },
  };
}

/**
 * Bagian formulir generik.
 * media: [{ urlPath, filePath, kind, label, hint, folder, defaultUrl, defaultNote, imageOpts, allowLink }]
 */
export function contentSection({ slug, title, intro, previewPage, build, media = [] }) {
  return async function render(root, ctx) {
    let data = structuredClone(ctx.content[slug]);
    const bar = savebar(save);
    const pickers = media.map((m) => ({
      ...m,
      picker: mediaPicker({ ...m, url: getPath(data, m.urlPath), onChange: () => bar.markDirty() }),
    }));
    const form = el('div', { class: 'form' }, ...build({ media: Object.fromEntries(pickers.map((p) => [p.urlPath, p.picker.el])) }));

    root.replaceChildren(
      el('header', { class: 'section-head' },
        el('div', {},
          el('h1', { class: 'section-head__title', text: title }),
          intro ? el('p', { class: 'section-head__intro', text: intro }) : null),
        previewPage ? el('a', { class: 'btn btn--ghost btn--sm', href: siteUrl(previewPage), target: '_blank', rel: 'noopener', html: icons.eye }, 'Lihat di website') : null),
      form,
      bar.el,
    );
    fillFields(form, data);
    trackChanges(form, bar);

    async function save() {
      const next = readFields(form, data);
      const uploaded = [];
      const toRemove = [];
      try {
        for (const p of pickers) {
          const st = p.picker.state;
          const oldPath = getPath(data, p.filePath);
          if (st.file) {
            const up = await ctx.backend.upload(st.file, p.folder);
            uploaded.push(up.path);
            setPath(next, p.urlPath, up.url);
            setPath(next, p.filePath, up.path);
            if (oldPath) toRemove.push(oldPath);
          } else if (st.link) {
            setPath(next, p.urlPath, st.link);
            setPath(next, p.filePath, '');
            if (oldPath) toRemove.push(oldPath);
          } else if (st.reset) {
            setPath(next, p.urlPath, p.defaultUrl || '');
            setPath(next, p.filePath, '');
            if (oldPath) toRemove.push(oldPath);
          }
        }
        await ctx.backend.saveContent(slug, next);
      } catch (err) {
        // batalkan file yang terlanjur diunggah
        await Promise.all(uploaded.map((path) => ctx.backend.removeFile(path)));
        err.friendly = friendlyError(err);
        throw err;
      }
      await Promise.all(toRemove.map((path) => ctx.backend.removeFile(path)));
      data = next;
      ctx.content[slug] = structuredClone(next);
      ctx.touch(slug);
      pickers.forEach((p) => p.picker.commit(getPath(next, p.urlPath)));
    }
  };
}
