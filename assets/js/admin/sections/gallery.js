// Bagian dashboard: Kelola Foto & Kelola Kenangan.
//  • Tambah / ganti / hapus foto → langsung tersimpan (ada notifikasi).
//  • Caption, tanggal, urutan, dan judul halaman → tersimpan saat klik SIMPAN.
import { el } from '../../ui/common.js';
import { icons } from '../icons.js';
import { assetUrl, siteUrl } from '../../data/content.js';
import { friendlyError } from '../../data/backend.js';
import { field, group, fillFields, readFields, savebar, toast, confirmDialog } from '../ui.js';
import { prepareImage, FileError } from '../media.js';

export function gallery({ album, title, intro, withDate, previewPage }) {
  return async function render(root, ctx) {
    const { backend } = ctx;
    let pageData = structuredClone(ctx.content[album]);
    let items = await backend.listPhotos(album);
    let saved = snapshot(items); // kondisi terakhir di server
    const bar = savebar(save);

    const list = el('ol', { class: 'photo-list', 'aria-label': 'Daftar foto' });
    const count = el('span', { class: 'pill' });
    const fileInput = el('input', { type: 'file', accept: 'image/*', multiple: true, class: 'sr-only' });
    const addBtn = el('label', { class: 'btn btn--primary', html: icons.plus }, fileInput, 'Tambah foto');
    const progress = el('p', { class: 'upload-progress', hidden: true, role: 'status' });
    const pageForm = el('div', {},
      el('div', { class: 'grid-2' },
        field({ label: 'Judul halaman', path: 'title', max: 120 }),
        field({ label: 'Subjudul', path: 'subtitle', max: 200 })));

    root.replaceChildren(
      el('header', { class: 'section-head' },
        el('div', {},
          el('h1', { class: 'section-head__title', text: title }),
          el('p', { class: 'section-head__intro', text: intro })),
        el('a', { class: 'btn btn--ghost btn--sm', href: siteUrl(previewPage), target: '_blank', rel: 'noopener', html: icons.eye }, 'Lihat di website')),
      group('Teks halaman', null, pageForm),
      el('section', { class: 'card' },
        el('header', { class: 'card__head card__head--row' },
          el('div', {},
            el('h2', { class: 'card__title' }, 'Foto ', count),
            el('p', { class: 'card__desc', text: 'Tambah, ganti, dan hapus langsung tersimpan. Caption, tanggal & urutan tersimpan saat klik SIMPAN.' })),
          addBtn),
        progress,
        list),
      bar.el,
    );
    fillFields(pageForm, pageData);
    pageForm.addEventListener('input', () => bar.markDirty());

    /* ---------- Render daftar ---------- */
    function draw() {
      count.textContent = items.length;
      if (!items.length) {
        list.replaceChildren(el('li', { class: 'photo-empty' }, 'Belum ada foto. Klik “Tambah foto” untuk mengunggah.'));
        return;
      }
      list.replaceChildren(...items.map((it, i) => card(it, i)));
    }

    function card(it, i) {
      const caption = el('textarea', { rows: 2, maxlength: 2000, placeholder: 'Tulis caption…', 'aria-label': `Caption foto ${i + 1}` });
      caption.value = it.caption || '';
      caption.addEventListener('input', () => { it.caption = caption.value; bar.markDirty(); });

      const date = withDate ? el('input', { type: 'text', maxlength: 120, placeholder: 'Tanggal / keterangan waktu', 'aria-label': `Tanggal foto ${i + 1}` }) : null;
      if (date) { date.value = it.date_label || ''; date.addEventListener('input', () => { it.date_label = date.value; bar.markDirty(); }); }

      const replaceInput = el('input', { type: 'file', accept: 'image/*', class: 'sr-only' });
      replaceInput.addEventListener('change', () => { const f = replaceInput.files[0]; replaceInput.value = ''; if (f) replacePhoto(it, f); });

      return el('li', { class: 'photo-item', 'data-id': it.id },
        el('div', { class: 'photo-item__thumb' },
          el('img', { src: assetUrl(it.image_url), alt: it.caption || `Foto ${i + 1}`, loading: 'lazy' }),
          el('span', { class: 'photo-item__no', text: String(i + 1).padStart(2, '0') })),
        el('div', { class: 'photo-item__fields' }, caption, date),
        el('div', { class: 'photo-item__actions' },
          el('button', { type: 'button', class: 'icon-btn', title: 'Pindah ke atas', 'aria-label': `Pindahkan foto ${i + 1} ke atas`, disabled: i === 0, html: icons.up, onclick: () => move(i, -1) }),
          el('button', { type: 'button', class: 'icon-btn', title: 'Pindah ke bawah', 'aria-label': `Pindahkan foto ${i + 1} ke bawah`, disabled: i === items.length - 1, html: icons.down, onclick: () => move(i, 1) }),
          el('label', { class: 'icon-btn', title: 'Ganti foto', 'aria-label': `Ganti foto ${i + 1}`, html: icons.swap }, replaceInput),
          el('button', { type: 'button', class: 'icon-btn icon-btn--danger', title: 'Hapus foto', 'aria-label': `Hapus foto ${i + 1}`, html: icons.trash, onclick: () => removePhoto(it) })));
    }

    function move(i, d) {
      const j = i + d;
      if (j < 0 || j >= items.length) return;
      [items[i], items[j]] = [items[j], items[i]];
      draw();
      bar.markDirty();
      list.querySelectorAll('.photo-item')[j]?.querySelectorAll('.icon-btn')[d < 0 ? 0 : 1]?.focus();
    }

    /* ---------- Tambah ---------- */
    fileInput.addEventListener('change', async () => {
      const files = [...fileInput.files];
      fileInput.value = '';
      if (!files.length) return;
      addBtn.classList.add('is-busy');
      let done = 0, failed = 0;
      for (const f of files) {
        progress.hidden = false;
        progress.textContent = `Mengunggah ${done + failed + 1} dari ${files.length}…`;
        let up;
        try {
          const img = await prepareImage(f);
          up = await backend.upload(img, album);
          const row = await backend.insertPhoto({
            album, image_url: up.url, storage_path: up.path, caption: '', date_label: '',
            position: items.length ? Math.max(...items.map((x) => x.position)) + 1 : 0,
          });
          items.push(row);
          saved.set(row.id, { caption: row.caption, date_label: row.date_label });
          done++;
          draw();
        } catch (err) {
          failed++;
          if (up?.path) await backend.removeFile(up.path);
          toast(`${f.name}: ${err instanceof FileError ? err.message : friendlyError(err)}`, 'err');
        }
      }
      progress.hidden = true;
      addBtn.classList.remove('is-busy');
      if (done) { toast(`${done} foto berhasil ditambahkan.`); ctx.touch(album); }
      if (done && !failed) list.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    /* ---------- Ganti ---------- */
    async function replacePhoto(it, f) {
      let up;
      try {
        progress.hidden = false;
        progress.textContent = 'Mengganti foto…';
        const img = await prepareImage(f);
        up = await backend.upload(img, album);
        const oldPath = it.storage_path;
        const row = await backend.updatePhoto(it.id, { image_url: up.url, storage_path: up.path });
        it.image_url = row.image_url; it.storage_path = row.storage_path;
        if (oldPath) await backend.removeFile(oldPath);
        draw();
        toast('Foto berhasil diganti.');
        ctx.touch(album);
      } catch (err) {
        if (up?.path) await backend.removeFile(up.path);
        toast(`Gagal mengganti foto: ${err instanceof FileError ? err.message : friendlyError(err)}`, 'err');
      } finally {
        progress.hidden = true;
      }
    }

    /* ---------- Hapus ---------- */
    async function removePhoto(it) {
      const ok = await confirmDialog({ title: 'Hapus foto ini?', message: 'Foto akan dihapus dari website dan tidak bisa dikembalikan.', okLabel: 'Hapus', danger: true });
      if (!ok) return;
      try {
        await backend.deletePhoto(it.id);
        if (it.storage_path) await backend.removeFile(it.storage_path);
        items = items.filter((x) => x.id !== it.id);
        saved.delete(it.id);
        draw();
        toast('Foto berhasil dihapus.');
        ctx.touch(album);
      } catch (err) {
        toast(`Gagal menghapus: ${friendlyError(err)}`, 'err');
      }
    }

    /* ---------- SIMPAN (teks + caption + urutan) ---------- */
    async function save() {
      try {
        const nextPage = readFields(pageForm, pageData);
        if (JSON.stringify(nextPage) !== JSON.stringify(pageData)) {
          await backend.saveContent(album, nextPage);
          pageData = nextPage;
          ctx.content[album] = structuredClone(nextPage);
        }
        for (const it of items) {
          const s = saved.get(it.id);
          if (s && (s.caption !== (it.caption || '') || s.date_label !== (it.date_label || ''))) {
            await backend.updatePhoto(it.id, { caption: it.caption || '', date_label: it.date_label || '' });
          }
        }
        const orderChanged = items.some((it, i) => it.position !== i);
        if (orderChanged) {
          await backend.reorder(items.map((it) => it.id));
          items.forEach((it, i) => { it.position = i; });
        }
        saved = snapshot(items);
        ctx.touch(album);
      } catch (err) {
        err.friendly = friendlyError(err);
        throw err;
      }
    }

    draw();
  };
}

function snapshot(items) {
  return new Map(items.map((it) => [it.id, { caption: it.caption || '', date_label: it.date_label || '' }]));
}

export const foto = gallery({
  album: 'foto', title: 'Kelola Foto', previewPage: 'gift/foto.html',
  intro: 'Foto-foto polaroid di halaman Foto.',
});
export const kenangan = gallery({
  album: 'kenangan', title: 'Kelola Kenangan', previewPage: 'gift/kenangan.html', withDate: true,
  intro: 'Galeri scrapbook di halaman Kenangan Foto, lengkap dengan tanggal & caption.',
});
