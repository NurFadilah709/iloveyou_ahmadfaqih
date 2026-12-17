// Lapisan data: satu-satunya tempat halaman publik mengambil konten.
// Membaca dari Supabase (atau demo lokal); placeholder dipakai sebagai cadangan
// untuk kolom yang kosong / bila server tidak bisa dihubungi.
import { placeholderContent } from './placeholder.js';
import { getBackend } from './backend.js';
import { fromRows } from './shape.js';

// Akar website (berfungsi juga di GitHub Pages yang memakai sub-folder /nama-repo/)
const ROOT = new URL('../../../', import.meta.url);

/** Ubah path relatif-akar ("assets/...") atau URL penuh menjadi URL yang bisa dipakai. */
export function assetUrl(path) {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return new URL(path.replace(/^\/+/, ''), ROOT).href;
}

/** URL halaman internal, misal siteUrl('gift/foto.html'). */
export const siteUrl = (path) => new URL(path, ROOT).href;

let pending;
export function loadContent() {
  pending ??= (async () => {
    try {
      const backend = await getBackend('public');
      if (!backend) return structuredClone(placeholderContent);
      const { content, photos } = await backend.loadAll();
      return fromRows(placeholderContent, content, photos);
    } catch (err) {
      console.warn('Konten tidak bisa dimuat, memakai placeholder:', err);
      return structuredClone(placeholderContent);
    }
  })();
  return pending;
}
