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
const youtubeLink = $('#youtube-link');
const cover = $('#cover');
const youtubeUrl = lagu.youtubeId
  ? `https://www.youtube.com/watch?v=${encodeURIComponent(lagu.youtubeId)}`
  : '';
const audioUrl = assetUrl(lagu.audioUrl);
const usesCustomAudio = audioUrl && audioUrl !== assetUrl('assets/audio/placeholder-melody.wav');
const useYoutube = Boolean(lagu.youtubeId && !usesCustomAudio);
const useAudio = !useYoutube && Boolean(audioUrl);

cover.src = assetUrl(lagu.coverUrl) || assetUrl('assets/img/placeholder/cover.svg');
cover.alt = `Cover lagu ${lagu.title || ''}`.trim();
if (youtubeUrl) youtubeLink.href = youtubeUrl;
if (useAudio) audio.src = audioUrl;

let youtube;
let youtubeReady = false;
let youtubeFailed = false;
let pendingPlay = false;
let isPlaying = false;
let seeking = false;
let progressTimer;
let playerReadyTimer;
let playStartTimer;

const fmt = (seconds) => {
  if (!Number.isFinite(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
};

function currentTime() {
  if (useYoutube) return youtubeReady ? youtube.getCurrentTime() || 0 : 0;
  return audio.currentTime || 0;
}

function duration() {
  if (useYoutube) return youtubeReady ? youtube.getDuration() || 0 : 0;
  return audio.duration || 0;
}

function updateProgress() {
  const d = duration();
  const time = currentTime();
  const progress = d ? (time / d) * 100 : 0;
  if (!seeking) seek.value = progress;
  seek.style.setProperty('--p', `${progress}%`);
  cur.textContent = fmt(time);
  dur.textContent = fmt(d);
}

function setPlayingUI(playing, label) {
  isPlaying = playing;
  player.classList.toggle('is-playing', playing);
  playBtn.innerHTML = playing ? icons.pause : icons.play;
  playBtn.setAttribute('aria-label', playing ? 'Jeda' : 'Putar');
  status.textContent = label || (playing ? 'sedang diputar' : (currentTime() > 0 ? 'dijeda' : 'siap diputar'));
}

function startProgress() {
  clearInterval(progressTimer);
  progressTimer = setInterval(updateProgress, 500);
}

function stopProgress() {
  clearInterval(progressTimer);
  updateProgress();
}

function showYoutubeFallback(message) {
  youtubeFailed = true;
  pendingPlay = false;
  clearTimeout(playerReadyTimer);
  clearTimeout(playStartTimer);
  stopProgress();
  setPlayingUI(false);
  error.textContent = message;
  error.hidden = false;
  youtubeLink.hidden = !youtubeUrl;
  status.textContent = 'buka melalui YouTube';
}

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);

  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      callback(value);
    };
    const timeout = setTimeout(() => finish(reject, new Error('YouTube API timeout')), 15000);
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousReady === 'function') previousReady();
      finish(resolve, window.YT);
    };

    let script = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.append(script);
    }
    script.addEventListener('error', () => finish(reject, new Error('YouTube API failed to load')), { once: true });
  });
}

function startYouTubePlayer(YT) {
  const size = Math.max(200, Math.round($('.record').clientWidth));
  playerReadyTimer = setTimeout(() => {
    if (!youtubeReady) showYoutubeFallback('YouTube tidak bisa dimuat di sini.');
  }, 15000);
  youtube = new YT.Player('youtube-player', {
    width: size,
    height: size,
    videoId: lagu.youtubeId,
    playerVars: {
      autoplay: 0,
      controls: 0,
      playsinline: 1,
      rel: 0,
      origin: location.origin,
    },
    events: {
      onReady: () => {
        clearTimeout(playerReadyTimer);
        youtubeReady = true;
        setPlayingUI(false, 'siap diputar');
        updateProgress();
        if (pendingPlay) requestYouTubePlay();
      },
      onStateChange: ({ data }) => {
        if (data === YT.PlayerState.PLAYING) {
          clearTimeout(playStartTimer);
          error.hidden = true;
          youtubeLink.hidden = true;
          setPlayingUI(true);
          startProgress();
        } else if (data === YT.PlayerState.PAUSED) {
          clearTimeout(playStartTimer);
          setPlayingUI(false);
          stopProgress();
        } else if (data === YT.PlayerState.ENDED) {
          youtube.seekTo(0, true);
          setPlayingUI(false, 'selesai — putar lagi?');
          stopProgress();
        } else if (data === YT.PlayerState.BUFFERING) {
          status.textContent = 'memuat lagu...';
        } else {
          updateProgress();
        }
      },
      onError: () => showYoutubeFallback('Video tidak bisa diputar di sini.'),
      onAutoplayBlocked: () => {
        pendingPlay = false;
        clearTimeout(playStartTimer);
        setPlayingUI(false, 'ketuk putar untuk memulai');
      },
    },
  });
}

setPlayingUI(false);
youtubeLink.hidden = true;
error.hidden = true;

if (useYoutube) {
  status.textContent = 'memuat lagu...';
  loadYouTubeApi()
    .then(startYouTubePlayer)
    .catch(() => showYoutubeFallback('YouTube tidak bisa dimuat di sini.'));
}

function requestYouTubePlay() {
  if (!youtubeReady) {
    pendingPlay = true;
    status.textContent = 'memuat lagu...';
    return;
  }
  pendingPlay = false;
  player.classList.add('is-playing');
  youtube.playVideo();
  clearTimeout(playStartTimer);
  playStartTimer = setTimeout(() => {
    if (!isPlaying) showYoutubeFallback('Video tidak bisa diputar di browser ini.');
  }, 12000);
}

playBtn.addEventListener('click', async () => {
  if (useYoutube) {
    if (youtubeFailed) {
      error.hidden = false;
      youtubeLink.hidden = !youtubeUrl;
      return;
    }
    error.hidden = true;
    if (!youtubeReady) {
      pendingPlay = true;
      status.textContent = 'memuat lagu...';
      return;
    }
    if (isPlaying) {
      youtube.pauseVideo();
    } else {
      requestYouTubePlay();
    }
    return;
  }

  error.hidden = true;
  if (!useAudio) {
    showYoutubeFallback('Tidak ada sumber lagu untuk diputar.');
    return;
  }
  if (audio.paused) {
    try { await audio.play(); } catch { error.hidden = false; }
  } else {
    audio.pause();
  }
});

function seekBy(seconds) {
  const next = Math.max(0, Math.min(duration() || Infinity, currentTime() + seconds));
  if (useYoutube && youtubeReady) youtube.seekTo(next, true);
  else if (useAudio && Number.isFinite(audio.duration)) audio.currentTime = next;
  updateProgress();
}

$('#back').addEventListener('click', () => seekBy(-10));
$('#fwd').addEventListener('click', () => seekBy(10));

seek.addEventListener('input', () => {
  seeking = true;
  seek.style.setProperty('--p', `${seek.value}%`);
  const d = duration();
  if (d) cur.textContent = fmt((seek.value / 100) * d);
});
seek.addEventListener('change', () => {
  const d = duration();
  if (d) {
    const time = (seek.value / 100) * d;
    if (useYoutube && youtubeReady) youtube.seekTo(time, true);
    else if (useAudio) audio.currentTime = time;
  }
  seeking = false;
  updateProgress();
});

audio.addEventListener('loadedmetadata', updateProgress);
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('play', () => { setPlayingUI(true); startProgress(); });
audio.addEventListener('pause', () => { setPlayingUI(false); stopProgress(); });
audio.addEventListener('ended', () => {
  setPlayingUI(false, 'selesai — putar lagi?');
  updateProgress();
});
audio.addEventListener('error', () => {
  error.textContent = 'Audio belum bisa diputar.';
  error.hidden = false;
  youtubeLink.hidden = !youtubeUrl;
  setPlayingUI(false);
});

// Info lagu di layar kunci HP
if ('mediaSession' in navigator) {
  navigator.mediaSession.metadata = new MediaMetadata({
    title: lagu.title || '',
    artwork: lagu.coverUrl ? [{ src: assetUrl(lagu.coverUrl), sizes: '512x512' }] : [],
  });
}
