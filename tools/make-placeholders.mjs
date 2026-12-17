// Membuat gambar placeholder (SVG) bernuansa soft blue.
// Jalankan: node tools/make-placeholders.mjs
// Gambar-gambar ini hanya sementara; nanti diganti lewat dashboard admin.
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'img', 'placeholder');
mkdirSync(out, { recursive: true });

const palettes = [
  ['#dbe8f4', '#9dbbdc', '#4b6a91'],
  ['#eef4fa', '#b7d0e8', '#2a3d63'],
  ['#c9dcef', '#7d98b8', '#1b2a47'],
  ['#e6eef7', '#a9c3de', '#4b6a91'],
  ['#d3e3f2', '#8eaed0', '#2a3d63'],
];

function scene(w, h, label, p, seed) {
  const [light, mid, deep] = p;
  const r = (n) => ((Math.sin(seed * 9301 + n * 49297) + 1) / 2);
  const sunX = w * (0.25 + r(1) * 0.5), sunY = h * (0.28 + r(2) * 0.12), sunR = Math.min(w, h) * 0.09;
  const hill = (y0, amp, col, op) =>
    `<path d="M0 ${h * y0} C ${w * 0.25} ${h * (y0 - amp)}, ${w * 0.55} ${h * (y0 + amp)}, ${w} ${h * (y0 - amp * 0.4)} L ${w} ${h} L 0 ${h} Z" fill="${col}" opacity="${op}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${mid}"/></linearGradient>
    <filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .1 0 0 0 0 .16 0 0 0 0 .28 0 0 0 .08 0"/></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="#f8f6f1" opacity=".85"/>
  ${hill(0.66, 0.08, '#f8f6f1', 0.35)}
  ${hill(0.76, 0.06, mid, 0.8)}
  ${hill(0.86, 0.05, deep, 0.55)}
  <rect width="${w}" height="${h}" filter="url(#n)"/>
  <text x="${w / 2}" y="${h * 0.52}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="${Math.min(w, h) * 0.075}" fill="${deep}" opacity=".75">${label}</text>
  <text x="${w / 2}" y="${h * 0.52 + Math.min(w, h) * 0.07}" text-anchor="middle" font-family="Arial, sans-serif" letter-spacing="4" font-size="${Math.min(w, h) * 0.03}" fill="${deep}" opacity=".55">GANTI LEWAT DASHBOARD</text>
</svg>`;
}

const files = [
  ['foto-1.svg', 800, 1000, 'foto 1'],
  ['foto-2.svg', 900, 900, 'foto 2'],
  ['foto-3.svg', 750, 1000, 'foto 3'],
  ['foto-4.svg', 1000, 750, 'foto 4'],
  ['foto-5.svg', 800, 1000, 'foto 5'],
  ['foto-6.svg', 900, 900, 'foto 6'],
  ['kenangan-1.svg', 1200, 800, 'kenangan 1'],
  ['kenangan-2.svg', 800, 1000, 'kenangan 2'],
  ['kenangan-3.svg', 900, 900, 'kenangan 3'],
  ['kenangan-4.svg', 1200, 750, 'kenangan 4'],
  ['kenangan-5.svg', 750, 1000, 'kenangan 5'],
  ['cover.svg', 800, 800, 'cover lagu'],
];

files.forEach(([name, w, h, label], i) => {
  writeFileSync(join(out, name), scene(w, h, label, palettes[i % palettes.length], i + 3));
});
console.log(`OK: ${files.length} placeholder dibuat di ${out}`);
