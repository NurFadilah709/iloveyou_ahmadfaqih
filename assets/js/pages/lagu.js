// Halaman Lagu: mini music player.
import { $ } from '../ui/common.js';
import { icons } from '../ui/ornaments.js';
import { initGiftPage } from '../ui/gift-page.js';
import { assetUrl } from '../data/content.js';

const { lagu } = await initGiftPage('lagu');

const player = $('#player');
const audio = $('#audio');
const playBtn = $('#play');
const seek = $('#seek');
const cur = $('#cur');
const dur = $('#dur');
const status = $('#status');
const error = $('#error');
const cover = $('#cover');

cover.src = assetUrl(lagu.coverUrl) || assetUrl('assets/img/placeholder/cover.svg');
cover.alt = `Cover lagu ${lagu.title || ''}`.trim();
audio.src = assetUrl(lagu.audioUrl);

let seeking = false;
const fmt = (s) => {
  if (!Number.isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

function setPlayingUI(playing) {
  player.classList.toggle('is-playing', playing);
  playBtn.innerHTML = playing ? icons.pause : icons.play;
  playBtn.setAttribute('aria-label', playing ? 'Jeda' : 'Putar');
  status.textContent = playing ? 'sedang diputar' : (audio.currentTime > 0 ? 'dijeda' : 'siap diputar');
}
setPlayingUI(false);

function updateProgress() {
  const d = audio.duration || 0;
  const p = d ? (audio.currentTime / d) * 100 : 0;
  if (!seeking) seek.value = p;
  seek.style.setProperty('--p', `${p}%`);
  cur.textContent = fmt(audio.currentTime);
}

playBtn.addEventListener('click', async () => {
  error.hidden = true;
  if (audio.paused) {
    try { await audio.play(); } catch { error.hidden = false; }
  } else {
    audio.pause();
  }
});
$('#back').addEventListener('click', () => { audio.currentTime = Math.max(0, audio.currentTime - 10); });
$('#fwd').addEventListener('click', () => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10); });


seek.addEventListener('input', () => {
  seeking = true;
  seek.style.setProperty('--p', `${seek.value}%`);
  if (audio.duration) cur.textContent = fmt((seek.value / 100) * audio.duration);
});
seek.addEventListener('change', () => {
  if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration;
  seeking = false;
});

audio.addEventListener('loadedmetadata', () => { dur.textContent = fmt(audio.duration); updateProgress(); });
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('play', () => setPlayingUI(true));
audio.addEventListener('pause', () => setPlayingUI(false));
audio.addEventListener('ended', () => { setPlayingUI(false); audio.currentTime = 0; updateProgress(); status.textContent = 'selesai — putar lagi?'; });
audio.addEventListener('error', () => { error.hidden = false; setPlayingUI(false); });

// Info lagu di layar kunci HP
if ('mediaSession' in navigator) {
  navigator.mediaSession.metadata = new MediaMetadata({
    title: lagu.title || '',
    artist: lagu.artist || '',
    artwork: lagu.coverUrl ? [{ src: assetUrl(lagu.coverUrl), sizes: '512x512' }] : [],
  });
}
