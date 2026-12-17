// Uji dashboard admin (mode demo lokal) di ukuran HP & laptop.
// Prasyarat: node tools/serve.mjs berjalan.  Jalankan: node tools/test-admin.mjs
import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';

const BASE = process.env.BASE_URL || 'http://localhost:5500/';
const OUT = 'screenshots';
mkdirSync(OUT, { recursive: true });
const AUDIO = readFileSync('assets/audio/placeholder-melody.wav');

const viewports = {
  hp: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  laptop: { viewport: { width: 1366, height: 860 }, deviceScaleFactor: 1 },
};
const results = [];
const check = (name, ok, info = '') => { results.push({ name, ok }); console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${name}${info ? ` — ${info}` : ''}`); };

const browser = await chromium.launch({ channel: 'msedge' });

for (const [vp, opts] of Object.entries(viewports)) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const shot = (n, full = false) => page.screenshot({ path: `${OUT}/admin-${vp}-${n}.png`, fullPage: full });
  const T = (n) => `[${vp}] ${n}`;
  const isHp = vp === 'hp';

  const nav = async (key) => {
    if (isHp) { await page.click('#menu-btn'); await page.waitForTimeout(400); }
    await page.click(`.nav__link[data-route="${key}"]`);
    await page.waitForSelector('.section-head__title');
    await page.waitForTimeout(300);
  };
  const saveAndWait = async () => {
    await page.click('.savebar__btn');
    await page.waitForSelector('.toast--ok', { timeout: 15000 });
    const txt = await page.textContent('.toast--ok:last-child');
    await page.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove()));
    return txt;
  };
  const makePng = async (color) => Buffer.from(await page.evaluate((c) => {
    const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 900;
    const g = cv.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 1200, 900);
    g.fillStyle = '#fff'; g.font = '120px serif'; g.fillText('uji', 480, 480);
    return cv.toDataURL('image/png').split(',')[1];
  }, color), 'base64');

  /* ---- 1. Login ---- */
  await page.goto(`${BASE}admin/`);
  await page.waitForSelector('#login-view:not([hidden])');
  check(T('halaman login tampil'), await page.isVisible('#login-form'));
  check(T('catatan mode demo tampil'), await page.isVisible('#demo-note'));
  await page.waitForTimeout(1000);
  await shot('1-login');

  // Pengunjung (belum login) tidak bisa menyimpan meski memanggil fungsi langsung
  const blocked = await page.evaluate(async () => {
    const { getBackend } = await import('/assets/js/data/backend.js');
    const b = await getBackend('admin');
    try { await b.saveContent('pesan', { title: 'DIBOBOL' }); return false; } catch { return true; }
  });
  check(T('tanpa login: penyimpanan ditolak'), blocked);

  await page.click('#demo-login');
  await page.waitForSelector('#app-view:not([hidden]) .stats');
  check(T('login → dashboard tampil'), (await page.locator('.stat').count()) === 6);
  await shot('2-dashboard', true);

  /* ---- 2. Pengaturan ---- */
  await nav('pengaturan');
  await page.fill('[data-path="menu.title"]', 'Menu Uji Admin');
  await page.fill('[data-path="opening.noResponses"]', 'reaksi uji satu\nreaksi uji dua');
  await page.uncheck('[data-path="sections.bunga.visible"]', { force: true });
  check(T('pengaturan: status "belum disimpan" muncul'), await page.isVisible('.savebar.is-dirty'));
  await shot('3-pengaturan');
  check(T('pengaturan: tersimpan'), /berhasil/.test(await saveAndWait()));

  /* ---- 3. Pindah halaman dengan perubahan belum disimpan → konfirmasi ---- */
  await page.fill('[data-path="siteTitle"]', 'judul belum disimpan');
  if (isHp) { await page.click('#menu-btn'); await page.waitForTimeout(400); }
  await page.click('.nav__link[data-route="pesan"]');
  await page.waitForSelector('#confirm[open]');
  check(T('peringatan perubahan belum disimpan muncul'), true);
  await page.click('#confirm [value="cancel"]');
  await page.waitForTimeout(300);
  check(T('batal pindah: tetap di Pengaturan'), (await page.textContent('.section-head__title')) === 'Pengaturan Website');
  await page.fill('[data-path="siteTitle"]', '[Judul Website]');
  await saveAndWait();

  /* ---- 4. Foto: tambah, caption, urutan, ganti, hapus ---- */
  await nav('foto');
  const n0 = await page.locator('.photo-item').count();
  await page.setInputFiles('.card__head--row input[type=file]', [
    { name: 'uji-1.png', mimeType: 'image/png', buffer: await makePng('#4b6a91') },
    { name: 'uji-2.png', mimeType: 'image/png', buffer: await makePng('#7d98b8') },
  ]);
  await page.waitForFunction((n) => document.querySelectorAll('.photo-item').length === n + 2, n0, { timeout: 20000 });
  check(T('foto: 2 foto berhasil diunggah'), true, `${n0} → ${n0 + 2}`);
  const lastSrc = await page.getAttribute('.photo-item:last-child img', 'src');
  check(T('foto: hasil unggah dikompres ke WebP'), /^data:image\/webp/.test(lastSrc));
  await page.fill('.photo-item:last-child textarea', 'Caption foto uji');
  await page.click('.photo-item:last-child .icon-btn[title="Pindah ke atas"]');
  await shot('4-foto');
  await saveAndWait();
  // ganti foto pertama
  await page.setInputFiles('.photo-item:first-child input[type=file]', { name: 'ganti.png', mimeType: 'image/png', buffer: await makePng('#1b2a47') });
  await page.waitForSelector('.toast--ok');
  check(T('foto: ganti foto berhasil'), /diganti/.test(await page.textContent('.toast--ok')));
  await page.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove()));
  // hapus foto kedua
  await page.click('.photo-item:nth-child(2) .icon-btn--danger');
  await page.waitForSelector('#confirm[open]');
  await shot('5-hapus-konfirmasi');
  await page.click('#confirm [value="ok"]');
  await page.waitForSelector('.toast--ok');
  const n1 = await page.locator('.photo-item').count();
  check(T('foto: hapus foto berhasil'), n1 === n0 + 1, `${n1} foto`);
  await page.fill('[data-path="title"]', 'Judul Foto Uji');
  await saveAndWait();

  /* ---- 5. Kenangan: tanggal + caption ---- */
  await nav('kenangan');
  await page.fill('.photo-item:first-child input[type=text]', '14 Februari 2026');
  await page.fill('.photo-item:first-child textarea', 'Kenangan pertama uji');
  await saveAndWait();
  check(T('kenangan: tanggal & caption tersimpan'), true);

  /* ---- 6. Bunga: teks + gambar ---- */
  await nav('bunga');
  await page.fill('[data-path="tagTo"]', 'Penerima Uji');
  await page.setInputFiles('.media input[type=file]', { name: 'buket.png', mimeType: 'image/png', buffer: await makePng('#9dbbdc') });
  await page.waitForTimeout(500);
  await shot('6-bunga', true);
  await saveAndWait();
  check(T('bunga: teks & gambar tersimpan'), true);

  /* ---- 7. Lagu: judul + audio ---- */
  await nav('lagu');
  await page.fill('[data-path="title"]', 'Lagu Uji');
  await page.setInputFiles('.grid-2--media .media:last-child input[type=file]', { name: 'lagu.wav', mimeType: 'audio/wav', buffer: AUDIO });
  await page.waitForTimeout(400);
  await shot('7-lagu', true);
  await saveAndWait();
  check(T('lagu: judul & audio tersimpan'), true);

  /* ---- 8. Pesan ---- */
  await nav('pesan');
  await page.fill('[data-path="body"]', 'Paragraf uji pertama.\n\nParagraf uji kedua.');
  await page.fill('[data-path="signature"]', 'Pengirim Uji');
  await shot('8-pesan', true);
  await saveAndWait();
  check(T('pesan: isi & tanda tangan tersimpan'), true);

  /* ---- 9. Cek website publik ---- */
  const pub = await ctx.newPage();
  pub.on('pageerror', (e) => errors.push(`publik: ${e.message}`));
  await pub.goto(`${BASE}menu.html`); await pub.waitForTimeout(1200);
  check(T('publik: judul menu berubah'), (await pub.textContent('.menu__title')) === 'Menu Uji Admin');
  check(T('publik: hadiah Bunga tersembunyi'), (await pub.locator('.gift-card').count()) === 4);
  await pub.goto(`${BASE}gift/foto.html`); await pub.waitForTimeout(1200);
  const caps = await pub.$$eval('.polaroid__cap', (n) => n.map((x) => x.textContent));
  check(T('publik: jumlah foto sesuai'), caps.length === n1, `${caps.length} foto`);
  check(T('publik: caption & urutan baru tampil'), caps.includes('Caption foto uji') && caps.indexOf('Caption foto uji') < caps.length - 1);
  check(T('publik: judul foto berubah'), (await pub.textContent('.hero__title')) === 'Judul Foto Uji');
  await pub.goto(`${BASE}gift/kenangan.html`); await pub.waitForTimeout(1200);
  check(T('publik: tanggal & caption kenangan tampil'), (await pub.textContent('.memory__date')) === '14 Februari 2026' && (await pub.textContent('.memory__caption')) === 'Kenangan pertama uji');
  await pub.goto(`${BASE}gift/bunga.html`); await pub.waitForTimeout(1500);
  check(T('publik: gambar & teks bunga tampil'), (await pub.locator('.bouquet__img').count()) === 1 && (await pub.textContent('.tag__name')) === 'Penerima Uji');
  await pub.goto(`${BASE}gift/lagu.html`); await pub.waitForTimeout(1000);
  await pub.click('#play'); await pub.waitForTimeout(1500);
  const audio = await pub.evaluate(() => { const a = document.querySelector('#audio'); return { src: a.src.slice(0, 15), t: a.currentTime }; });
  check(T('publik: lagu baru terpasang & berbunyi'), audio.src.startsWith('data:audio') && audio.t > 0.2 && (await pub.textContent('.track__title')) === 'Lagu Uji');
  await pub.goto(`${BASE}gift/pesan.html`); await pub.waitForTimeout(1000);
  check(T('publik: isi surat berubah (2 paragraf)'), (await pub.locator('#letter-body p').count()) === 2 && (await pub.textContent('.letter__signature')) === 'Pengirim Uji');
  await pub.goto(`${BASE}index.html`); await pub.waitForTimeout(1200);
  await pub.click('#btn-no'); await pub.waitForTimeout(700);
  check(T('publik: reaksi tombol menolak dari pengaturan'), /reaksi uji/.test(await pub.textContent('#sad-bubble-text')));
  await pub.close();

  /* ---- 10. Logout ---- */
  if (isHp) { await page.click('#menu-btn'); await page.waitForTimeout(400); await shot('9-menu-hp'); }
  await page.click('#side-logout');
  await page.waitForSelector('#login-view:not([hidden])');
  check(T('logout → kembali ke login'), true);
  await page.reload(); await page.waitForSelector('#login-view:not([hidden])');
  check(T('setelah logout & muat ulang: tetap harus login'), await page.isVisible('#login-form'));

  check(T('tidak ada error JavaScript'), errors.length === 0, errors.slice(0, 3).join(' | '));
  await ctx.close();
}
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} pemeriksaan lulus.`);
process.exit(failed.length ? 1 : 0);
