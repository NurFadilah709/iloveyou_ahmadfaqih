// Ornamen & ikon SVG buatan sendiri (tanpa aset pihak ketiga).

const line = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';

export const icons = {
  heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 20.6s-7.6-4.6-9.7-9.3C.8 7.9 3 4.4 6.5 4.4c2.2 0 3.8 1.2 5.5 3.3 1.7-2.1 3.3-3.3 5.5-3.3 3.5 0 5.7 3.5 4.2 6.9-2.1 4.7-9.7 9.3-9.7 9.3z"/></svg>`,
  heartLine: `<svg viewBox="0 0 24 24" aria-hidden="true" ${line}><path d="M12 20.6s-7.6-4.6-9.7-9.3C.8 7.9 3 4.4 6.5 4.4c2.2 0 3.8 1.2 5.5 3.3 1.7-2.1 3.3-3.3 5.5-3.3 3.5 0 5.7 3.5 4.2 6.9-2.1 4.7-9.7 9.3-9.7 9.3z"/></svg>`,
  arrowLeft: `<svg viewBox="0 0 24 24" aria-hidden="true" ${line}><path d="M19 12H5M11 6l-6 6 6 6"/></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" aria-hidden="true" ${line}><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  chevronLeft: `<svg viewBox="0 0 24 24" aria-hidden="true" ${line}><path d="M15 5l-7 7 7 7"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" aria-hidden="true" ${line}><path d="M9 5l7 7-7 7"/></svg>`,
  close: `<svg viewBox="0 0 24 24" aria-hidden="true" ${line}><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>`,
  back10: `<svg viewBox="0 0 24 24" aria-hidden="true" ${line}><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/><text x="12" y="15.2" text-anchor="middle" font-size="7" font-family="DM Sans, sans-serif" fill="currentColor" stroke="none" font-weight="600">10</text></svg>`,
  fwd10: `<svg viewBox="0 0 24 24" aria-hidden="true" ${line}><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4h-4"/><text x="12" y="15.2" text-anchor="middle" font-size="7" font-family="DM Sans, sans-serif" fill="currentColor" stroke="none" font-weight="600">10</text></svg>`,
  replay: `<svg viewBox="0 0 24 24" aria-hidden="true" ${line}><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></svg>`,

  // Ikon menu hadiah (garis halus)
  camera: `<svg viewBox="0 0 48 48" aria-hidden="true" ${line}><path d="M9 17h6l3-5h12l3 5h6a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V19a2 2 0 0 1 2-2z"/><circle cx="24" cy="27" r="7"/><circle cx="24" cy="27" r="3"/><path d="M35.5 21.5h1.5"/></svg>`,
  bouquet: `<svg viewBox="0 0 48 48" aria-hidden="true" ${line}><path d="M15 25l9 17 9-17"/><path d="M19.5 33.5h9"/><circle cx="18" cy="18" r="5"/><circle cx="30" cy="18" r="5"/><circle cx="24" cy="11" r="5"/><circle cx="24" cy="11" r="1.4"/><circle cx="18" cy="18" r="1.4"/><circle cx="30" cy="18" r="1.4"/><path d="M13 22c-3.5 0-6-2.5-6.5-6 3.5 0 6 2 6.5 6zM35 22c3.5 0 6-2.5 6.5-6-3.5 0-6 2-6.5 6z"/></svg>`,
  vinyl: `<svg viewBox="0 0 48 48" aria-hidden="true" ${line}><circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="5.5"/><circle cx="24" cy="24" r="1.2" fill="currentColor"/><path d="M24 12.5A11.5 11.5 0 0 1 35.5 24M24 16.5A7.5 7.5 0 0 1 31.5 24"/></svg>`,
  letter: `<svg viewBox="0 0 48 48" aria-hidden="true" ${line}><rect x="7" y="13" width="34" height="23" rx="2"/><path d="M7 15l17 12 17-12"/><path d="M24 33.2s-3.6-2.2-4.6-4.4c-.7-1.6.3-3.3 2-3.3 1 0 1.8.6 2.6 1.6.8-1 1.6-1.6 2.6-1.6 1.7 0 2.7 1.7 2 3.3-1 2.2-4.6 4.4-4.6 4.4z" fill="currentColor" stroke="none" opacity=".55"/></svg>`,
  memories: `<svg viewBox="0 0 48 48" aria-hidden="true" ${line}><g transform="rotate(-9 18 25)"><rect x="8" y="12" width="20" height="25" rx="1.5"/></g><g transform="rotate(7 29 23)"><rect x="19" y="9" width="21" height="26" rx="1.5" fill="var(--icon-fill, #fffdf9)"/><path d="M22.5 27l4.5-5 3.5 3.5 3-3 3.5 4.5"/><circle cx="25.5" cy="15.5" r="1.6"/><path d="M22.5 31h13"/></g></svg>`,
};

/* ---------- Pita (bow) ---------- */
export function bow({ fill = '#b7d0e8', tail = '#9dbbdc', stroke = '#4b6a91', knot = '#7d98b8' } = {}) {
  return `<svg viewBox="0 0 120 92" aria-hidden="true" fill="none" stroke-linejoin="round">
    <path d="M56 46 C 50 62, 40 76, 28 88 L 40 90 C 48 76, 55 62, 60 50 Z" fill="${tail}" stroke="${stroke}" stroke-width="1.4"/>
    <path d="M64 46 C 70 62, 80 76, 92 88 L 80 90 C 72 76, 65 62, 60 50 Z" fill="${tail}" stroke="${stroke}" stroke-width="1.4"/>
    <path d="M60 41 C 46 20, 16 8, 10 24 C 5 39, 34 48, 60 44 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>
    <path d="M60 41 C 74 20, 104 8, 110 24 C 115 39, 86 48, 60 44 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>
    <path d="M56 40 C 44 28, 26 22, 20 27" stroke="${stroke}" stroke-width="1" opacity=".45"/>
    <path d="M64 40 C 76 28, 94 22, 100 27" stroke="${stroke}" stroke-width="1" opacity=".45"/>
    <ellipse cx="60" cy="43" rx="8.5" ry="7.5" fill="${knot}" stroke="${stroke}" stroke-width="1.4"/>
  </svg>`;
}

/* ---------- Ranting bunga forget-me-not ---------- */
function forgetMeNot(cx, cy, r = 4.5, fill = '#b7d0e8') {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 - 90) * Math.PI / 180;
    s += `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r).toFixed(1)}" r="${(r * .78).toFixed(1)}" fill="${fill}" stroke="#7d98b8" stroke-width=".6"/>`;
  }
  return s + `<circle cx="${cx}" cy="${cy}" r="${(r * .45).toFixed(1)}" fill="#f8f6f1"/><circle cx="${cx}" cy="${cy}" r="${(r * .2).toFixed(1)}" fill="#4b6a91"/>`;
}
function leaf(x, y, ang, len = 15) {
  return `<path d="M0 0 Q ${len / 2} ${-len * .38} ${len} 0 Q ${len / 2} ${len * .38} 0 0 Z" transform="translate(${x} ${y}) rotate(${ang})" fill="#b4c6d6" stroke="#7d98b8" stroke-width=".6"/>`;
}
export function sprig() {
  return `<svg viewBox="0 0 130 130" aria-hidden="true" fill="none">
    <path d="M8 126 C 38 98, 62 68, 112 16" stroke="#7d98b8" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M54 80 C 64 72, 76 66, 92 64" stroke="#7d98b8" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M36 98 C 32 86, 34 72, 40 60" stroke="#7d98b8" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M80 50 C 78 42, 80 34, 86 28" stroke="#7d98b8" stroke-width="1" stroke-linecap="round"/>
    ${leaf(22, 112, -100, 16)}${leaf(26, 108, -20, 15)}${leaf(46, 88, -110, 14)}${leaf(64, 72, -25, 14)}
    ${leaf(72, 66, -95, 13)}${leaf(96, 36, -30, 12)}${leaf(92, 40, -120, 12)}
    ${forgetMeNot(112, 16, 5.5)}${forgetMeNot(92, 64, 4.8, '#c9dcef')}${forgetMeNot(40, 58, 4.6)}
    ${forgetMeNot(86, 27, 3.8, '#9dbbdc')}${forgetMeNot(102, 26, 2.8, '#dbe8f4')}
    <circle cx="58" cy="70" r="2.2" fill="#9dbbdc"/><circle cx="34" cy="74" r="1.8" fill="#c9dcef"/>
  </svg>`;
}

/* ---------- Jepit kayu untuk polaroid ---------- */
export function clip() {
  return `<svg viewBox="0 0 18 40" aria-hidden="true">
    <rect x="2" y="2" width="14" height="36" rx="3" fill="#9dbbdc" stroke="#4b6a91" stroke-width="1"/>
    <rect x="2" y="2" width="14" height="36" rx="3" fill="url(#clipShade)" opacity=".0"/>
    <path d="M9 4 V 36" stroke="#4b6a91" stroke-width=".8" opacity=".6"/>
    <rect x="3.5" y="14" width="11" height="5" rx="1.2" fill="#dbe8f4" stroke="#4b6a91" stroke-width=".8"/>
  </svg>`;
}

/* ---------- Untaian tali dengan hati (garland) ---------- */
export function garland() {
  const p0 = [0, 8], p1 = [500, 92], p2 = [1000, 8];
  const at = (t) => [0, 1].map((k) => (1 - t) ** 2 * p0[k] + 2 * (1 - t) * t * p1[k] + t * t * p2[k]);
  let items = '';
  const ts = [.08, .2, .32, .44, .56, .68, .8, .92];
  ts.forEach((t, i) => {
    const [x, y] = at(t);
    const len = 14 + (i % 3) * 7;
    const c = ['#7d98b8', '#b7d0e8', '#4b6a91'][i % 3];
    items += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + len).toFixed(1)}" stroke="#9fb3c7" stroke-width="1"/>`;
    if (i % 2 === 0) {
      items += `<path transform="translate(${(x - 9).toFixed(1)} ${(y + len - 2).toFixed(1)}) scale(.75)" fill="${c}" d="M12 20.6s-7.6-4.6-9.7-9.3C.8 7.9 3 4.4 6.5 4.4c2.2 0 3.8 1.2 5.5 3.3 1.7-2.1 3.3-3.3 5.5-3.3 3.5 0 5.7 3.5 4.2 6.9-2.1 4.7-9.7 9.3-9.7 9.3z"/>`;
    } else {
      items += `<circle cx="${x.toFixed(1)}" cy="${(y + len + 5).toFixed(1)}" r="5" fill="${c}"/>`;
    }
  });
  return `<svg viewBox="0 0 1000 140" aria-hidden="true" fill="none">
    <path d="M0 8 Q 500 92 1000 8" stroke="#9fb3c7" stroke-width="1.4"/>${items}</svg>`;
}

/* ---------- Segel lilin ---------- */
export function seal() {
  return `<svg viewBox="0 0 60 60" aria-hidden="true">
    <defs><radialGradient id="sealG" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#3d5888"/><stop offset="1" stop-color="#1b2a47"/></radialGradient></defs>
    <path d="M30 2c4 0 5 3 8.5 4s7-1 9 2.5 0 6 1.5 9 5 4.5 4.5 8.5-3 4.5-3 8 3 6 1 9-6 2-8.5 4.5-2.5 6.5-6.5 7.5-5.5-2-9-2-5 3-9 2-3.5-5-6.5-7S5.5 48 4 44.5s2-5.5 1.5-9S1 30 2 26s5-4 6-7.5-1.5-6.5 1-9 6.5-.5 9.5-2S26 2 30 2z" fill="url(#sealG)"/>
    <circle cx="30" cy="30" r="17" fill="none" stroke="#7d98b8" stroke-width="1" opacity=".55"/>
    <path transform="translate(19 19.5) scale(.92)" fill="#dbe8f4" d="M12 20.6s-7.6-4.6-9.7-9.3C.8 7.9 3 4.4 6.5 4.4c2.2 0 3.8 1.2 5.5 3.3 1.7-2.1 3.3-3.3 5.5-3.3 3.5 0 5.7 3.5 4.2 6.9-2.1 4.7-9.7 9.3-9.7 9.3z"/>
  </svg>`;
}

/* ---------- Wajah sedih kecil (reaksi tombol "gamau") ---------- */
export function sadFace() {
  return `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-linecap="round">
    <circle cx="24" cy="25" r="18" fill="#eef4fa" stroke="#4b6a91" stroke-width="1.3"/>
    <ellipse cx="13.5" cy="30" rx="3.2" ry="2" fill="#b7d0e8" opacity=".75"/>
    <ellipse cx="34.5" cy="30" rx="3.2" ry="2" fill="#b7d0e8" opacity=".75"/>
    <path d="M13.5 19.5 L19.5 16.8 M28.5 16.8 L34.5 19.5" stroke="#2a3d63" stroke-width="1.3"/>
    <circle cx="18.5" cy="24" r="2.6" fill="#1b2a47"/><circle cx="29.5" cy="24" r="2.6" fill="#1b2a47"/>
    <circle cx="19.4" cy="23" r=".85" fill="#fff"/><circle cx="30.4" cy="23" r=".85" fill="#fff"/>
    <path d="M20 34 Q24 30.6 28 34" stroke="#1b2a47" stroke-width="1.4"/>
    <path class="sad-tear" d="M31.5 28 q-2.4 3.4 0 4.9 q2.4 -1.5 0 -4.9z" fill="#9dbbdc" stroke="#7d98b8" stroke-width=".6"/>
  </svg>`;
}

/** Isi semua elemen [data-ornament="nama"] dengan SVG yang sesuai. */
export function mountOrnaments(root = document) {
  const map = { bow, sprig, clip, garland, seal, sadFace, heart: () => icons.heart, heartLine: () => icons.heartLine };
  root.querySelectorAll('[data-ornament]').forEach((el) => {
    const fn = map[el.dataset.ornament];
    if (fn && !el.firstElementChild) el.innerHTML = fn();
  });
  root.querySelectorAll('[data-icon]').forEach((el) => {
    const svg = icons[el.dataset.icon];
    if (svg && !el.firstElementChild) el.insertAdjacentHTML('afterbegin', svg);
  });
}
