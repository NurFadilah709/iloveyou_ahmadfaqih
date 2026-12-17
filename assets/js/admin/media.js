// Kompres foto di browser sebelum diunggah (hemat kuota gratis) + validasi file.

const IMAGE_MAX_BYTES = 20 * 1024 * 1024;
const AUDIO_MAX_BYTES = 20 * 1024 * 1024;
const AUDIO_EXT = ['mp3', 'm4a', 'aac', 'wav', 'ogg', 'oga', 'webm'];

export class FileError extends Error {}

/**
 * Perkecil gambar ke sisi terpanjang `maxSide` px dan simpan sebagai WebP
 * (atau JPEG/PNG bila browser tidak bisa membuat WebP). GIF dibiarkan apa adanya.
 */
export async function prepareImage(file, { maxSide = 1800, quality = 0.86, keepAlpha = false } = {}) {
  if (!file.type.startsWith('image/')) throw new FileError('File yang dipilih bukan gambar.');
  if (file.size > IMAGE_MAX_BYTES * 2) throw new FileError('Gambar terlalu besar (maksimal 40 MB sebelum dikompres).');
  if (file.type === 'image/gif') {
    if (file.size > IMAGE_MAX_BYTES) throw new FileError('GIF terlalu besar (maksimal 20 MB).');
    return file;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // cadangan untuk browser lama
    bitmap = await new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new FileError('Gambar tidak bisa dibaca. Coba format JPG atau PNG.'));
      img.src = URL.createObjectURL(file);
    });
  }
  const w0 = bitmap.width, h0 = bitmap.height;
  const scale = Math.min(1, maxSide / Math.max(w0, h0));
  const w = Math.round(w0 * scale), h = Math.round(h0 * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();

  const toBlob = (type, q) => new Promise((res) => canvas.toBlob(res, type, q));
  let blob = await toBlob('image/webp', quality);
  if (!blob || blob.type !== 'image/webp') blob = await toBlob(keepAlpha ? 'image/png' : 'image/jpeg', quality);
  if (!blob) throw new FileError('Gambar gagal diproses.');
  // Bila hasil kompres justru lebih besar & ukuran tidak berubah, pakai file asli
  if (scale === 1 && blob.size >= file.size && ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return file;

  const ext = blob.type.split('/')[1].replace('jpeg', 'jpg');
  const base = (file.name || 'foto').replace(/\.[^.]+$/, '');
  return new File([blob], `${base}.${ext}`, { type: blob.type });
}

export function checkAudio(file) {
  const ext = (file.name || '').split('.').pop().toLowerCase();
  if (!file.type.startsWith('audio/') && !AUDIO_EXT.includes(ext)) throw new FileError('File yang dipilih bukan audio (gunakan MP3, M4A, WAV, atau OGG).');
  if (file.size > AUDIO_MAX_BYTES) throw new FileError(`Audio terlalu besar (${(file.size / 1048576).toFixed(1)} MB). Maksimal 20 MB.`);
  if (!file.type) {
    const map = { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', webm: 'audio/webm' };
    return new File([file], file.name, { type: map[ext] || 'audio/mpeg' });
  }
  return file;
}

export const formatSize = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
