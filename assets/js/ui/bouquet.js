// Ilustrasi buket bunga biru (digambar dengan kode, tanpa aset luar).
// Setiap bunga diberi delay sendiri agar "mekar" bergantian.

function rng(seed) {
  let s = seed % 2147483647;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const f = (n) => n.toFixed(1);

export function bouquetSVG() {
  const r = rng(11);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  let delay = 0.25;
  const nextDelay = (step = .07) => (delay += step).toFixed(2);

  /* ---------- Daun eucalyptus ---------- */
  let greens = '';
  const base = [200, 420];
  [-56, -42, -30, -16, -4, 9, 22, 34, 47, 58].forEach((deg, i) => {
    const a = deg * Math.PI / 180;
    const L = 220 + r() * 70;
    const ex = base[0] + Math.sin(a) * L, ey = base[1] - Math.cos(a) * L;
    const cx = base[0] + Math.sin(a) * L * .45 + (r() - .5) * 30, cy = base[1] - Math.cos(a) * L * .55;
    let g = `<path d="M${base[0]} ${base[1]} Q ${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}" stroke="#8ea4b6" stroke-width="1.3" fill="none"/>`;
    for (let t = .5; t <= 1.001; t += .1) {
      const x = (1 - t) ** 2 * base[0] + 2 * (1 - t) * t * cx + t * t * ex;
      const y = (1 - t) ** 2 * base[1] + 2 * (1 - t) * t * cy + t * t * ey;
      const side = (Math.round(t * 10) % 2 ? 1 : -1) * (7 + r() * 3);
      const rr = 7 + r() * 3.5;
      g += `<circle cx="${f(x + side * Math.cos(a))}" cy="${f(y + side * Math.sin(a))}" r="${f(rr)}" fill="${pick(['#b6c8d6', '#a7bbcb', '#c3d3df'])}" stroke="#8399ab" stroke-width=".7"/>`;
    }
    greens += `<g class="bq-green" style="--d:${(i * .05).toFixed(2)}s">${g}</g>`;
  });

  /* ---------- Hydrangea ---------- */
  const hydraColors = ['#b7d0e8', '#9dbbdc', '#c9dcef', '#8eaed0', '#dbe8f4'];
  function hydrangea(cx, cy, R) {
    let s = `<circle cx="${cx}" cy="${cy}" r="${f(R * .95)}" fill="#a9c3de" opacity=".55"/>`;
    const n = Math.round(R * R / 52);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const ang = r() * Math.PI * 2, d = Math.sqrt(r()) * R * .88;
      pts.push([cx + Math.cos(ang) * d, cy + Math.sin(ang) * d]);
    }
    pts.sort((a, b) => a[1] - b[1]);
    pts.forEach(([x, y]) => {
      const c = pick(hydraColors), sc = .85 + r() * .45, rot = r() * 90;
      let fl = '';
      for (let k = 0; k < 4; k++) {
        fl += `<ellipse cx="0" cy="-4.2" rx="3.6" ry="4.6" transform="rotate(${k * 90})" fill="${c}" stroke="#6f8db0" stroke-width=".45"/>`;
      }
      fl += `<circle r="1.2" fill="#4b6a91" opacity=".75"/>`;
      s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${sc.toFixed(2)})">${fl}</g>`;
    });
    return `<g class="bq-flower" style="--d:${nextDelay(.12)}s">${s}</g>`;
  }

  /* ---------- Mawar ---------- */
  function rose(cx, cy, R, light = true) {
    const fill = light ? '#f4f7fb' : '#c9dcef';
    const stroke = light ? '#9fb8d2' : '#6f8db0';
    let s = '';
    for (let k = 0; k < 6; k++) {
      const a = k * 60 + r() * 14;
      s += `<ellipse cx="0" cy="${f(-R * .52)}" rx="${f(R * .52)}" ry="${f(R * .55)}" transform="rotate(${f(a)})" fill="${fill}" stroke="${stroke}" stroke-width=".8"/>`;
    }
    s += `<circle r="${f(R * .62)}" fill="${fill}" stroke="${stroke}" stroke-width=".8"/>`;
    // spiral kelopak tengah
    let d = '';
    for (let t = 0; t <= 5.2 * Math.PI; t += .25) {
      const rr = R * .58 * (1 - t / (5.6 * Math.PI));
      d += `${t === 0 ? 'M' : 'L'}${f(Math.cos(t) * rr)} ${f(Math.sin(t) * rr)} `;
    }
    s += `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="1" stroke-linecap="round"/>`;
    return `<g class="bq-flower" style="--d:${nextDelay(.14)}s"><g transform="translate(${cx} ${cy}) rotate(${f(r() * 360)})">${s}</g></g>`;
  }

  /* ---------- Baby's breath ---------- */
  function babysBreath(cx, cy) {
    let s = '';
    for (let i = 0; i < 9; i++) {
      const x = cx + (r() - .5) * 36, y = cy + (r() - .5) * 30;
      s += `<path d="M${cx} ${cy + 18} Q ${f((cx + x) / 2)} ${f(cy + 8)} ${f(x)} ${f(y)}" stroke="#a7bbcb" stroke-width=".7" fill="none"/>`;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.2 + r() * 1.4)}" fill="#fff" stroke="#b7c9da" stroke-width=".5"/>`;
    }
    return `<g class="bq-flower bq-small" style="--d:${nextDelay(.05)}s">${s}</g>`;
  }

  const flowers = [
    hydrangea(132, 182, 48),
    hydrangea(270, 176, 50),
    rose(202, 128, 32, true),
    hydrangea(200, 226, 44),
    rose(148, 252, 27, false),
    rose(262, 248, 29, true),
    hydrangea(106, 262, 32),
    hydrangea(300, 258, 32),
    rose(216, 182, 22, false),
  ].join('');
  const breath = [[88, 140], [318, 128], [160, 96], [252, 92], [70, 215], [334, 205], [200, 76]]
    .map(([x, y]) => babysBreath(x, y)).join('');

  return `<svg class="bouquet__svg" viewBox="0 0 400 540" role="img" aria-label="Ilustrasi buket bunga biru">
  <defs>
    <linearGradient id="wrapFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfaf6"/><stop offset="1" stop-color="#ece9e1"/></linearGradient>
    <linearGradient id="wrapBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dbe8f4"/><stop offset="1" stop-color="#b7d0e8"/></linearGradient>
  </defs>
  <g class="bq-sway">
    <!-- batang bawah -->
    <g stroke="#8ea4b6" stroke-width="2.4" stroke-linecap="round">
      <path d="M190 440 L182 515"/><path d="M197 440 L195 520"/><path d="M204 440 L207 520"/><path d="M211 440 L219 514"/>
    </g>
    <!-- kertas belakang -->
    <path class="bq-wrap" d="M52 196 Q 200 118 348 196 L 226 440 L 174 440 Z" fill="url(#wrapBlue)" stroke="#9fb8d2" stroke-width="1.2"/>
    ${greens}
    ${breath}
    ${flowers}
    <!-- kertas depan -->
    <g class="bq-wrap">
      <path d="M78 246 Q 140 276 200 262 Q 262 276 322 246 L 228 448 L 172 448 Z" fill="url(#wrapFront)" stroke="#bccadb" stroke-width="1.2"/>
      <path d="M200 262 L 200 446" stroke="#d6dde6" stroke-width="1"/>
      <path d="M140 272 L 184 446" stroke="#dfe4ea" stroke-width="1"/>
      <path d="M262 272 L 216 446" stroke="#dfe4ea" stroke-width="1"/>
      <path d="M96 258 Q 150 300 200 290 Q 250 300 304 258 L 300 272 Q 250 312 200 302 Q 150 312 100 272 Z" fill="#dbe8f4" opacity=".7"/>
    </g>
    <!-- ikatan pita -->
    <rect x="168" y="430" width="64" height="15" rx="3" fill="#2a3d63"/>
    <g class="bq-bow" transform="translate(146 400) scale(.9)">
      <path d="M56 46 C 50 62, 40 76, 28 88 L 40 90 C 48 76, 55 62, 60 50 Z" fill="#2a3d63" stroke="#1b2a47" stroke-width="1.2"/>
      <path d="M64 46 C 70 62, 80 76, 92 88 L 80 90 C 72 76, 65 62, 60 50 Z" fill="#2a3d63" stroke="#1b2a47" stroke-width="1.2"/>
      <path d="M60 41 C 46 20, 16 8, 10 24 C 5 39, 34 48, 60 44 Z" fill="#3d5888" stroke="#1b2a47" stroke-width="1.2"/>
      <path d="M60 41 C 74 20, 104 8, 110 24 C 115 39, 86 48, 60 44 Z" fill="#3d5888" stroke="#1b2a47" stroke-width="1.2"/>
      <path d="M56 40 C 44 28, 26 22, 20 27 M64 40 C 76 28, 94 22, 100 27" stroke="#7d98b8" stroke-width="1" fill="none" opacity=".6"/>
      <ellipse cx="60" cy="43" rx="8.5" ry="7.5" fill="#2a3d63" stroke="#1b2a47" stroke-width="1.2"/>
    </g>
  </g>
</svg>`;
}
