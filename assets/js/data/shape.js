// Konversi antara bentuk konten yang dipakai halaman publik
// dan bentuk baris database (site_content + photos).
// Dipakai oleh website publik, dashboard admin, dan generator seed.

/** Konten utuh → baris database. */
export function toRows(c) {
  const content = {
    settings: c.settings,
    foto: { title: c.foto.title, subtitle: c.foto.subtitle },
    kenangan: { title: c.kenangan.title, subtitle: c.kenangan.subtitle },
    bunga: { imagePath: '', ...c.bunga },
    lagu: { coverPath: '', audioPath: '', ...c.lagu },
    pesan: c.pesan,
  };
  const photos = [
    ...c.foto.photos.map((p, i) => ({ album: 'foto', image_url: p.src, caption: p.caption || '', date_label: '', position: i })),
    ...c.kenangan.items.map((k, i) => ({ album: 'kenangan', image_url: k.src, caption: k.caption || '', date_label: k.date || '', position: i })),
  ];
  return { content, photos };
}

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Gabung dalam (deep merge): nilai dari `over` menimpa `base`, kunci yang hilang tetap dari base. */
export function deepMerge(base, over) {
  if (!isObj(base) || !isObj(over)) return over === undefined ? base : over;
  const out = { ...base };
  for (const [k, v] of Object.entries(over)) out[k] = v === undefined ? base[k] : deepMerge(base[k], v);
  return out;
}

/** Baris database → konten utuh (dengan placeholder sebagai cadangan). */
export function fromRows(defaults, contentRows, photoRows) {
  const by = Object.fromEntries((contentRows || []).map((r) => [r.slug, r.data || {}]));
  const out = structuredClone(defaults);
  out.settings = deepMerge(out.settings, by.settings);
  out.bunga = deepMerge(out.bunga, by.bunga);
  out.lagu = deepMerge(out.lagu, by.lagu);
  out.pesan = deepMerge(out.pesan, by.pesan);
  Object.assign(out.foto, pick(by.foto, ['title', 'subtitle']));
  Object.assign(out.kenangan, pick(by.kenangan, ['title', 'subtitle']));

  if (photoRows) {
    const sorted = [...photoRows].sort((a, b) => a.position - b.position || String(a.created_at).localeCompare(String(b.created_at)));
    out.foto.photos = sorted.filter((p) => p.album === 'foto').map((p) => ({ id: p.id, src: p.image_url, caption: p.caption }));
    out.kenangan.items = sorted.filter((p) => p.album === 'kenangan').map((p) => ({ id: p.id, src: p.image_url, caption: p.caption, date: p.date_label }));
  }
  return out;
}

function pick(obj, keys) {
  const o = {};
  keys.forEach((k) => { if (obj && obj[k] !== undefined) o[k] = obj[k]; });
  return o;
}
