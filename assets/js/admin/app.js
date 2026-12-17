// =========================================================
// DASHBOARD ADMIN — login, cek hak admin, navigasi antar bagian.
// Keamanan sebenarnya ada di database (RLS); tampilan ini hanya
// menyembunyikan menu dari orang yang tidak berhak.
// =========================================================
import { $, $$, el } from '../ui/common.js';
import { mountOrnaments } from '../ui/ornaments.js';
import { icons } from './icons.js';
import { getBackend, friendlyError, backendMode } from '../data/backend.js';
import { placeholderContent } from '../data/placeholder.js';
import { toRows, deepMerge } from '../data/shape.js';
import { toast, confirmDialog, dirtyState } from './ui.js';
import { dashboard } from './sections/dashboard.js';
import { foto, kenangan } from './sections/gallery.js';
import { bunga, lagu, pesan, pengaturan } from './sections/forms.js';

const ROUTES = [
  { key: 'dashboard', label: 'Dashboard', icon: 'home', render: dashboard },
  { key: 'foto', label: 'Kelola Foto', icon: 'camera', render: foto },
  { key: 'bunga', label: 'Kelola Bunga', icon: 'bouquet', render: bunga },
  { key: 'lagu', label: 'Kelola Lagu', icon: 'vinyl', render: lagu },
  { key: 'pesan', label: 'Kelola Pesan', icon: 'letter', render: pesan },
  { key: 'kenangan', label: 'Kelola Kenangan', icon: 'memories', render: kenangan },
  { key: 'pengaturan', label: 'Pengaturan Website', icon: 'settings', render: pengaturan },
];

const views = ['boot', 'setup', 'login', 'denied', 'app'];
function show(view) {
  views.forEach((v) => { $(`#${v}-view`).hidden = v !== view; });
  document.body.dataset.view = view;
}

mountOrnaments();
$('#menu-btn').innerHTML = icons.menu;
$('#side-site').insertAdjacentHTML('afterbegin', icons.external);
$('#side-logout').insertAdjacentHTML('afterbegin', icons.logout);
const backend = await getBackend('admin');
let ctx = null;
let current = null;

/* ---------- Awal ---------- */
if (!backend) {
  show('setup');
} else {
  if (backend.mode === 'demo') {
    $('#demo-note').hidden = false;
    $('#mode-badge').hidden = false;
  }
  backend.onAuthChange((user) => { if (!user && ctx) { ctx = null; showLogin(); } });
  const user = await backend.currentUser();
  if (user) await enter(user); else showLogin();
}

/* ---------- Login ---------- */
function showLogin() {
  show('login');
  $('#login-form').reset();
  $('#login-error').hidden = true;
  setTimeout(() => (backend.mode === 'demo' ? $('#demo-login') : $('#login-email'))?.focus(), 50);
}

$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const btn = form.querySelector('[type="submit"]');
  const errBox = $('#login-error');
  errBox.hidden = true;
  btn.disabled = true;
  btn.textContent = 'Memeriksa…';
  try {
    await backend.signIn(form.email.value.trim(), form.password.value);
    form.password.value = '';
    await enter(await backend.currentUser());
  } catch (err) {
    errBox.textContent = friendlyError(err);
    errBox.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Masuk';
  }
});

$('#demo-login').addEventListener('click', async () => {
  await backend.demoSignIn();
  await enter(await backend.currentUser());
});

$('#pw-toggle').addEventListener('click', () => {
  const inp = $('#login-password');
  const showPw = inp.type === 'password';
  inp.type = showPw ? 'text' : 'password';
  $('#pw-toggle').textContent = showPw ? 'sembunyikan' : 'lihat';
  $('#pw-toggle').setAttribute('aria-pressed', String(showPw));
});

/* ---------- Masuk ke dashboard ---------- */
async function enter(user) {
  let isAdmin = false;
  try {
    isAdmin = await backend.isAdmin();
  } catch (err) {
    toast(`Gagal memeriksa akses: ${friendlyError(err)}`, 'err');
  }
  if (!isAdmin) {
    $('#denied-email').textContent = user?.email || '';
    show('denied');
    return;
  }
  const { content } = await backend.loadAll();
  const defaults = toRows(placeholderContent).content;
  const rows = Object.fromEntries(content.map((r) => [r.slug, r.data]));
  ctx = {
    backend,
    content: Object.fromEntries(Object.keys(defaults).map((slug) => [slug, deepMerge(defaults[slug], rows[slug] || {})])),
    touch() { /* hook untuk penanda "terakhir diubah" */ },
  };
  $('#user-email').textContent = user?.email || '';
  show('app');
  buildNav();
  await go(routeFromHash());
}

/* ---------- Navigasi ---------- */
function buildNav() {
  $('#nav').replaceChildren(...ROUTES.map((r) => el('a', { class: 'nav__link', href: `#/${r.key}`, 'data-route': r.key, html: icons[r.icon], onclick: closeDrawer }, r.label)));
}
const routeFromHash = () => {
  const k = location.hash.replace(/^#\/?/, '');
  return ROUTES.some((r) => r.key === k) ? k : 'dashboard';
};

let reverting = false;
window.addEventListener('hashchange', async () => {
  if (!ctx) return;
  if (reverting) { reverting = false; return; }
  const target = routeFromHash();
  if (target === current) return;
  if (dirtyState.dirty) {
    reverting = true;
    location.hash = `#/${current}`;
    const ok = await confirmDialog({ title: 'Tinggalkan halaman ini?', message: 'Ada perubahan yang belum disimpan. Kalau pindah sekarang, perubahan itu akan hilang.', okLabel: 'Tinggalkan', danger: true });
    if (!ok) return;
    dirtyState.dirty = false;
    location.hash = `#/${target}`;
    return;
  }
  go(target);
});

async function go(key) {
  const route = ROUTES.find((r) => r.key === key);
  current = key;
  if (location.hash !== `#/${key}`) history.replaceState(null, '', `#/${key}`);
  $$('.nav__link').forEach((a) => a.toggleAttribute('aria-current', a.dataset.route === key));
  $('#appbar-title').textContent = route.label;
  document.title = `${route.label} · Admin`;
  closeDrawer();
  const main = $('#content');
  main.replaceChildren(el('div', { class: 'loading', role: 'status' }, el('span', { class: 'loading__heart', html: icons.heart }), 'Memuat…'));
  window.scrollTo({ top: 0 });
  dirtyState.dirty = false;
  try {
    await route.render(main, ctx);
  } catch (err) {
    console.error(err);
    main.replaceChildren(el('div', { class: 'card error-card' },
      el('h2', { class: 'card__title', text: 'Bagian ini gagal dimuat' }),
      el('p', { text: friendlyError(err) }),
      el('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: () => go(key) }, 'Coba lagi')));
  }
  main.focus({ preventScroll: true });
}

/* ---------- Menu samping (drawer di HP) ---------- */
function closeDrawer() { document.body.classList.remove('drawer-open'); $('#menu-btn').setAttribute('aria-expanded', 'false'); }
$('#menu-btn').addEventListener('click', () => {
  const open = !document.body.classList.contains('drawer-open');
  document.body.classList.toggle('drawer-open', open);
  $('#menu-btn').setAttribute('aria-expanded', String(open));
});
$('#scrim').addEventListener('click', closeDrawer);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

/* ---------- Keluar ---------- */
async function logout() {
  if (dirtyState.dirty) {
    const ok = await confirmDialog({ title: 'Keluar sekarang?', message: 'Ada perubahan yang belum disimpan dan akan hilang.', okLabel: 'Keluar', danger: true });
    if (!ok) return;
  }
  dirtyState.dirty = false;
  await backend.signOut();
  ctx = null;
  history.replaceState(null, '', location.pathname);
  showLogin();
  toast('Kamu sudah keluar.');
}
$$('[data-logout]').forEach((b) => b.addEventListener('click', logout));

export { backendMode };
