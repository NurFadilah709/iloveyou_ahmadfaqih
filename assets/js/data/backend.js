// =========================================================
// BACKEND — satu pintu untuk semua akses data.
//
//  • mode "supabase": dipakai bila config.js sudah diisi.
//  • mode "demo"    : HANYA di localhost & bila Supabase belum diisi.
//                     Data disimpan di browser (IndexedDB) supaya
//                     dashboard bisa dicoba sebelum Supabase siap.
//  • mode "none"    : website online tanpa Supabase → placeholder.
// =========================================================
import { SUPABASE_URL, SUPABASE_ANON_KEY, STORAGE_BUCKET } from '../config.js';
import { placeholderContent } from './placeholder.js';
import { toRows } from './shape.js';

const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';

export function backendMode() {
  if (SUPABASE_URL && SUPABASE_ANON_KEY) return 'supabase';
  if (['localhost', '127.0.0.1'].includes(location.hostname)) return 'demo';
  return 'none';
}

const cache = {};
/** @param {'public'|'admin'} role  public = tanpa sesi login tersimpan */
export function getBackend(role = 'public') {
  const mode = backendMode();
  cache[role] ??= mode === 'supabase' ? supabaseBackend(role) : mode === 'demo' ? demoBackend() : Promise.resolve(null);
  return cache[role];
}

/** Pesan error yang ramah untuk ditampilkan. */
export function friendlyError(err) {
  const m = String(err?.message || err || '');
  if (/invalid login credentials/i.test(m)) return 'Email atau password salah.';
  if (/email not confirmed/i.test(m)) return 'Email belum dikonfirmasi di Supabase.';
  if (/failed to fetch|network|load failed/i.test(m)) return 'Tidak bisa terhubung ke server. Periksa koneksi internet.';
  if (/row-level security|permission|not authorized|unauthorized|403|jwt/i.test(m)) return 'Akses ditolak. Pastikan kamu login sebagai admin.';
  if (/payload too large|exceeded the maximum|too large|413/i.test(m)) return 'Ukuran file terlalu besar (maksimal 20 MB).';
  if (/mime|invalid_mime|not supported/i.test(m)) return 'Jenis file tidak didukung.';
  if (/quota|storage limit/i.test(m)) return 'Kuota penyimpanan gratis penuh.';
  return m || 'Terjadi kesalahan.';
}

const fileExt = (file) => {
  const fromName = (file.name || '').split('.').pop().toLowerCase();
  if (fromName && fromName.length <= 5 && fromName !== file.name) return fromName;
  return ({ 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'audio/mpeg': 'mp3' })[file.type] || 'bin';
};
const newPath = (folder, file) => `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt(file)}`;

/* =========================================================
   SUPABASE
   ========================================================= */
async function supabaseBackend(role) {
  const { createClient } = await import(SUPABASE_JS);
  const admin = role === 'admin';
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: admin, autoRefreshToken: admin, detectSessionInUrl: false, storageKey: 'gift-admin-auth' },
  });
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  const bucket = () => sb.storage.from(STORAGE_BUCKET);

  return {
    mode: 'supabase',

    // ---- baca semua konten ----
    async loadAll() {
      const [content, photos] = await Promise.all([
        sb.from('site_content').select('slug, data, updated_at'),
        sb.from('photos').select('*').order('position').order('created_at'),
      ]);
      return { content: ok(content), photos: ok(photos) };
    },

    // ---- auth ----
    async signIn(email, password) {
      ok(await sb.auth.signInWithPassword({ email, password }));
    },
    async signOut() { await sb.auth.signOut(); },
    async currentUser() {
      const { data } = await sb.auth.getSession();
      return data.session?.user || null;
    },
    async isAdmin() { return ok(await sb.rpc('is_admin')) === true; },
    onAuthChange(cb) { sb.auth.onAuthStateChange((_e, session) => cb(session?.user || null)); },

    // ---- konten ----
    async saveContent(slug, data) {
      return ok(await sb.from('site_content').upsert({ slug, data }).select().single());
    },

    // ---- foto ----
    async listPhotos(album) {
      return ok(await sb.from('photos').select('*').eq('album', album).order('position').order('created_at'));
    },
    async insertPhoto(row) { return ok(await sb.from('photos').insert(row).select().single()); },
    async updatePhoto(id, patch) { return ok(await sb.from('photos').update(patch).eq('id', id).select().single()); },
    async deletePhoto(id) {
      const rows = ok(await sb.from('photos').delete().eq('id', id).select());
      if (!rows.length) throw new Error('permission: foto tidak terhapus');
    },
    async reorder(ids) {
      const res = await Promise.all(ids.map((id, i) => sb.from('photos').update({ position: i }).eq('id', id).select('id')));
      res.forEach((r) => { if (r.error) throw r.error; if (!r.data?.length) throw new Error('permission: urutan tidak tersimpan'); });
    },

    // ---- file ----
    async upload(file, folder) {
      const path = newPath(folder, file);
      ok(await bucket().upload(path, file, { contentType: file.type || undefined, cacheControl: '31536000', upsert: false }));
      return { path, url: bucket().getPublicUrl(path).data.publicUrl };
    },
    async removeFile(path) {
      if (!path) return;
      const { error } = await bucket().remove([path]);
      if (error) console.warn('Gagal menghapus file lama:', error.message);
    },
  };
}

/* =========================================================
   DEMO LOKAL (IndexedDB) — hanya untuk mencoba di laptop
   ========================================================= */
function idb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('gift-demo', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idbGet(key) {
  const db = await idb();
  return new Promise((res, rej) => { const r = db.transaction('kv').objectStore('kv').get(key); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
}
async function idbSet(key, val) {
  const db = await idb();
  return new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(val, key); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
}
const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
const sameData = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isPlaceholder = (value) => typeof value === 'string' && /^\s*(?:\[[^\]]+\][,.!?;:]?\s*)+$/.test(value);
const isUnchangedPhotoPlaceholder = (photo) => {
  const index = photo.position + 1;
  return photo.album === 'foto'
    && photo.image_url === `assets/img/placeholder/foto-${index}.svg`
    && photo.caption === `[caption foto ${index}]`
    && !photo.storage_path;
};

function refreshDemoDefaults(value, previous, current) {
  if (value === undefined) return structuredClone(current);
  if (previous !== undefined && sameData(value, previous)) return structuredClone(current);
  if (isPlaceholder(value) && !isPlaceholder(current)) return structuredClone(current);
  if (!isObject(value) || !isObject(current)) return structuredClone(value);

  const result = { ...current, ...value };
  for (const [key, next] of Object.entries(current)) {
    result[key] = refreshDemoDefaults(value[key], isObject(previous) ? previous[key] : undefined, next);
  }
  return result;
}

const fileToDataUrl = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(file); });
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

async function demoBackend() {
  const { content: defaultContent, photos: defaultPhotos } = toRows(placeholderContent);
  let state = await idbGet('state');
  if (!state) {
    const now = new Date().toISOString();
    state = {
      content: Object.entries(defaultContent).map(([slug, data]) => ({ slug, data, updated_at: now })),
      photos: defaultPhotos.map((p) => ({ ...p, id: uid(), storage_path: null, created_at: now, updated_at: now })),
      files: {},
      defaults: structuredClone(defaultContent),
    };
    await idbSet('state', state);
  } else {
    // Refresh untouched defaults while preserving values saved through the demo admin.
    const previousDefaults = state.defaults || {};
    let changed = false;
    for (const [slug, defaults] of Object.entries(defaultContent)) {
      let row = state.content.find((item) => item.slug === slug);
      if (!row) {
        row = { slug, data: structuredClone(defaults), updated_at: new Date().toISOString() };
        state.content.push(row);
        changed = true;
      } else {
        const data = refreshDemoDefaults(row.data, previousDefaults[slug], defaults);
        if (!sameData(row.data, data)) {
          row.data = data;
          changed = true;
        }
      }
    }
    if (Array.isArray(state.photos) && state.photos.length && state.photos.every(isUnchangedPhotoPlaceholder)) {
      const previousPhotos = state.photos;
      const now = new Date().toISOString();
      state.photos = defaultPhotos.map((photo) => {
        const previous = previousPhotos.find((item) => item.position === photo.position);
        return {
          ...photo,
          id: previous?.id || uid(),
          storage_path: null,
          created_at: previous?.created_at || now,
          updated_at: now,
        };
      });
      changed = true;
    }
    if (!sameData(state.defaults, defaultContent)) {
      state.defaults = structuredClone(defaultContent);
      changed = true;
    }
    if (changed) await idbSet('state', state);
  }
  const save = () => idbSet('state', state);
  const SESSION = 'gift-demo-session';
  const listeners = [];
  const emit = (u) => listeners.forEach((cb) => cb(u));
  const demoUser = { id: 'demo', email: 'mode-demo@localhost' };
  const requireLogin = () => { if (sessionStorage.getItem(SESSION) !== '1') throw new Error('permission: belum login'); };
  const now = () => new Date().toISOString();

  return {
    mode: 'demo',
    async loadAll() {
      state = (await idbGet('state')) || state;
      return { content: structuredClone(state.content), photos: structuredClone(state.photos) };
    },
    async signIn() { throw new Error('Mode demo: gunakan tombol "Masuk mode demo".'); },
    async demoSignIn() { sessionStorage.setItem(SESSION, '1'); emit(demoUser); },
    async signOut() { sessionStorage.removeItem(SESSION); emit(null); },
    async currentUser() { return sessionStorage.getItem(SESSION) === '1' ? demoUser : null; },
    async isAdmin() { return sessionStorage.getItem(SESSION) === '1'; },
    onAuthChange(cb) { listeners.push(cb); },

    async saveContent(slug, data) {
      requireLogin();
      const row = state.content.find((r) => r.slug === slug);
      if (row) { row.data = structuredClone(data); row.updated_at = now(); } else state.content.push({ slug, data: structuredClone(data), updated_at: now() });
      await save();
      return structuredClone(state.content.find((r) => r.slug === slug));
    },
    async listPhotos(album) {
      return structuredClone(state.photos.filter((p) => p.album === album).sort((a, b) => a.position - b.position));
    },
    async insertPhoto(row) {
      requireLogin();
      const r = { caption: '', storage_path: null, ...row, id: uid(), created_at: now(), updated_at: now() };
      state.photos.push(r); await save(); return structuredClone(r);
    },
    async updatePhoto(id, patch) {
      requireLogin();
      const r = state.photos.find((p) => p.id === id);
      if (!r) throw new Error('Foto tidak ditemukan');
      Object.assign(r, patch, { updated_at: now() }); await save(); return structuredClone(r);
    },
    async deletePhoto(id) {
      requireLogin();
      state.photos = state.photos.filter((p) => p.id !== id); await save();
    },
    async reorder(ids) {
      requireLogin();
      ids.forEach((id, i) => { const r = state.photos.find((p) => p.id === id); if (r) r.position = i; });
      await save();
    },
    async upload(file, folder) {
      requireLogin();
      if (file.size > 20 * 1024 * 1024) throw new Error('too large');
      const path = newPath(folder, file);
      const url = await fileToDataUrl(file);
      return { path, url };
    },
    async removeFile() { /* data URL ikut terhapus bersama barisnya */ },
  };
}
