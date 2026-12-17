// Daftar lima hadiah (struktur tetap; teksnya diatur lewat konten/dashboard).
export const GIFTS = [
  { key: 'foto', no: '01', label: 'Foto', href: 'gift/foto.html', icon: 'camera', tone: 'paper' },
  { key: 'bunga', no: '02', label: 'Bunga', href: 'gift/bunga.html', icon: 'bouquet', tone: 'powder' },
  { key: 'lagu', no: '03', label: 'Lagu', href: 'gift/lagu.html', icon: 'vinyl', tone: 'paper' },
  { key: 'pesan', no: '04', label: 'Pesan', href: 'gift/pesan.html', icon: 'letter', tone: 'navy' },
  { key: 'kenangan', no: '05', label: 'Kenangan Foto', href: 'gift/kenangan.html', icon: 'memories', tone: 'mist' },
];

export function visibleGifts(settings) {
  return GIFTS.filter((g) => settings?.sections?.[g.key]?.visible !== false);
}
