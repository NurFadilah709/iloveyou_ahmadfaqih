// Uji tampilan + interaksi semua halaman publik, lalu simpan screenshot.
// Prasyarat: server lokal berjalan (node tools/serve.mjs).
// Jalankan: node tools/screenshot.mjs
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE_URL || 'http://localhost:5500/';
const OUT = 'screenshots';
mkdirSync(OUT, { recursive: true });

const viewports = {
  hp: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  laptop: { viewport: { width: 1366, height: 820 }, deviceScaleFactor: 1 },
};

const results = [];
const check = (name, ok, info = '') => { results.push({ name, ok, info }); console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${name}${info ? ` — ${info}` : ''}`); };

const browser = await chromium.launch({ channel: 'msedge' });

for (const [vpName, vp] of Object.entries(viewports)) {
  const ctx = await browser.newContext({ ...vp, reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const settle = async (ms = 1800) => { await page.waitForLoadState('networkidle'); await page.waitForTimeout(ms); };
  const shot = async (name, full = true) => page.screenshot({ path: `${OUT}/${vpName}-${name}.png`, fullPage: full });
  const noHScroll = async (label) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`[${vpName}] ${label}: tidak ada scroll horizontal`, over <= 1, over > 1 ? `lebih ${over}px` : '');
  };

  // 1. Pembuka
  await page.goto(BASE); await settle();
  await shot('1-pembuka', false);
  check(`[${vpName}] pembuka: pertanyaan tampil`, (await page.textContent('#question')) === 'udah siap dengan kejutan dari aku?');
  await noHScroll('pembuka');

  // tombol "gamau" kabur
  const before = await page.locator('#btn-no').boundingBox();
  await page.locator('#btn-no').click();
  await page.waitForTimeout(800);
  const after = await page.locator('#btn-no').boundingBox();
  check(`[${vpName}] tombol "gamau, males" berpindah`, before && after && (Math.abs(before.x - after.x) + Math.abs(before.y - after.y) > 20));
  check(`[${vpName}] respon penolakan muncul`, ((await page.textContent('#response')) || '').length > 0);

  // Gelembung reaksi sedih: tampil, di dalam layar, tidak menutupi tombol "siap"
  const bubbleState = () => page.evaluate(() => {
    const b = document.querySelector('#sad-bubble');
    const r = b.getBoundingClientRect(), y = document.querySelector('#btn-yes').getBoundingClientRect();
    const hit = r.left < y.right && r.right > y.left && r.top < y.bottom && r.bottom > y.top;
    return {
      shown: b.classList.contains('is-shown') && getComputedStyle(b).opacity > .9,
      text: document.querySelector('#sad-bubble-text').textContent,
      face: !!b.querySelector('svg'),
      inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
      coversYes: hit,
    };
  });
  const s1 = await bubbleState();
  check(`[${vpName}] gelembung reaksi sedih tampil + wajah sedih`, s1.shown && s1.face && s1.text.length > 0, `"${s1.text}"`);
  check(`[${vpName}] gelembung berada di dalam layar`, s1.inside);
  check(`[${vpName}] gelembung tidak menutupi tombol "siap"`, !s1.coversYes);
  await shot('1b-pembuka-menolak', false);

  const texts = [s1.text];
  let allInside = s1.inside, anyCover = s1.coversYes;
  for (let i = 0; i < 6; i++) {
    const vis = await page.locator('#btn-no:not(.is-gone)').count();
    if (!vis) break;
    await page.locator('#btn-no').click({ force: true });
    await page.waitForTimeout(700);
    const s = await bubbleState();
    if (s.shown) { texts.push(s.text); allInside &&= s.inside; anyCover ||= s.coversYes; }
    if (i === 1) await shot('1b2-pembuka-menolak-lagi', false);
  }
  const noRepeat = texts.every((t, i) => i === 0 || t !== texts[i - 1]);
  check(`[${vpName}] kalimat reaksi bervariasi tiap klik`, noRepeat && new Set(texts).size >= 3, texts.join(' | '));
  check(`[${vpName}] semua gelembung tetap di layar & tidak menutupi "siap"`, allInside && !anyCover);
  await page.waitForTimeout(900);
  check(`[${vpName}] tombol menolak hilang setelah beberapa kali`, (await page.locator('#btn-no.is-gone').count()) === 1);
  await shot('1c-pembuka-akhir', false);

  // tombol "siap" → menu
  await Promise.all([page.waitForURL(/menu\.html/), page.locator('#btn-yes').click()]);
  check(`[${vpName}] tombol "siappp sayanggg" membuka menu`, page.url().endsWith('menu.html'));

  // 2. Menu
  await settle();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await shot('2-menu');
  check(`[${vpName}] menu: 4 kartu hadiah`, (await page.locator('.gift-card').count()) === 4);
  await noHScroll('menu');

  // 3. Halaman detail
  const gifts = ['foto', 'bunga', 'lagu', 'pesan'];
  for (const [i, g] of gifts.entries()) {
    await page.goto(`${BASE}menu.html`); await settle(600);
    await Promise.all([page.waitForURL(new RegExp(`gift/${g}\\.html`)), page.locator('.gift-card').nth(i).click()]);
    await settle(g === 'bunga' ? 3200 : 1500);
    // gulir agar semua elemen "reveal" muncul
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 300) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(900);
    check(`[${vpName}] kartu ${g} membuka halaman ${g}`, page.url().includes(`gift/${g}.html`));
    await noHScroll(g);

    if (g === 'foto') {
      const imgs = await page.evaluate(() => [...document.querySelectorAll('main img')].map((im) => im.complete && im.naturalWidth > 0));
      check(`[${vpName}] ${g}: semua foto termuat`, imgs.length > 0 && imgs.every(Boolean), `${imgs.length} foto`);
      const photos = await page.locator('.polaroid').count();
      check(`[${vpName}] ${g}: tepat tiga foto asli ditampilkan`, photos === 3, `${photos} polaroid`);
      const captions = await page.locator('.polaroid__cap').allTextContents();
      check(`[${vpName}] ${g}: caption sesuai urutan`, captions.join('|') === 'ini pertama kali aku sama faqih ketemu|disini faqih nembak akuu wkwkw|pulang ke serang dalam keadaan punya pacar hehee');
    }
    if (g === 'lagu') {
      check(`[${vpName}] lagu: cover Photomatics termuat utuh`, await page.locator('.record__cover').evaluate((img) => img.complete && img.naturalWidth > 0 && img.src.includes('cover-lagu-photomatics.webp') && getComputedStyle(img).objectFit === 'contain'));
      await page.waitForFunction(() => document.querySelector('#status')?.textContent === 'siap diputar' || !document.querySelector('#youtube-link')?.hidden, null, { timeout: 20000 });
      await page.locator('#play').click();
      await page.waitForFunction(() => document.querySelector('#status')?.textContent === 'sedang diputar' || !document.querySelector('#youtube-link')?.hidden, null, { timeout: 20000 });
      const state = await page.evaluate(() => ({
        playing: document.querySelector('#status').textContent === 'sedang diputar',
        fallback: !document.querySelector('#youtube-link').hidden,
        href: document.querySelector('#youtube-link').href,
      }));
      check(`[${vpName}] lagu: YouTube aktif atau tautan fallback tampil`, state.playing || state.fallback, state.playing ? 'YouTube sedang diputar' : state.href);
      if (state.playing) {
        await page.waitForFunction(() => document.querySelector('#cur').textContent !== '0:00', null, { timeout: 5000 });
        await page.locator('#play').click();
        await page.waitForFunction(() => document.querySelector('#status').textContent === 'dijeda', null, { timeout: 5000 });
        check(`[${vpName}] lagu: tombol pause menghentikan playback`, true);
      } else {
        check(`[${vpName}] lagu: tautan fallback membuka video`, state.href === 'https://www.youtube.com/watch?v=1CJZBxJTS_Y');
      }
      await shot(`3-${g}-diputar`, false);
    }
    await shot(`3-${g}`);

    if (g === 'pesan') {
      await page.locator('#envelope').click({ force: true });
      await page.waitForTimeout(700);
      await shot('3-pesan-membuka', false);
      await page.waitForTimeout(1900);
      check(`[${vpName}] pesan: surat terbuka`, await page.locator('#letter').isVisible());
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      await shot('3-pesan-surat');
    }
    if (g === 'foto') {
      await page.locator('.polaroid').first().click();
      await page.waitForTimeout(600);
      check(`[${vpName}] foto: lightbox terbuka`, await page.locator('.lightbox.is-open').isVisible());
      await shot('3-foto-lightbox', false);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
    }

    // tombol kembali ke menu
    await Promise.all([page.waitForURL(/menu\.html/), page.locator('.back-link').click()]);
    check(`[${vpName}] ${g}: tombol kembali ke menu berfungsi`, page.url().endsWith('menu.html'));
  }

  check(`[${vpName}] tidak ada error JavaScript`, errors.length === 0, errors.slice(0, 3).join(' | '));
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} pemeriksaan lulus.`);
process.exit(failed.length ? 1 : 0);
