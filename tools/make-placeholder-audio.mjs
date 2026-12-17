// Membuat melodi "music box" placeholder (komposisi orisinal, bebas hak cipta).
// Jalankan: node tools/make-placeholder-audio.mjs
// Hasil: assets/audio/placeholder-melody.wav
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const rate = 22050;
const bpm = 84;
const beat = 60 / bpm;

// Nada dalam nomor MIDI. Progresi sederhana: C – Am – F – G (diulang 2x dengan variasi).
const melody = [
  [72, 1], [76, 0.5], [79, 0.5], [76, 1], [74, 1],
  [69, 1], [72, 0.5], [76, 0.5], [74, 2],
  [65, 1], [69, 0.5], [72, 0.5], [77, 1], [76, 1],
  [74, 1], [71, 0.5], [74, 0.5], [79, 2],
  [72, 1], [76, 0.5], [79, 0.5], [84, 1], [83, 1],
  [81, 1], [79, 0.5], [76, 0.5], [77, 2],
  [76, 1], [74, 0.5], [72, 0.5], [74, 1], [71, 1],
  [72, 4],
];
const chords = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]];

const totalBeats = melody.reduce((s, [, d]) => s + d, 0);
const seconds = totalBeats * beat + 2.5;
const buf = new Float32Array(Math.ceil(seconds * rate));

const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function pluck(midi, start, dur, gain) {
  const f = hz(midi);
  const s0 = Math.floor(start * rate);
  const len = Math.floor((dur + 1.8) * rate);
  for (let i = 0; i < len && s0 + i < buf.length; i++) {
    const t = i / rate;
    const env = Math.exp(-t * 3.2) * Math.min(1, t * 400);
    const v = Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 6)
      + 0.12 * Math.sin(2 * Math.PI * f * 3.01 * t) * Math.exp(-t * 9);
    buf[s0 + i] += v * env * gain;
  }
}

let t = 0;
melody.forEach(([m, d]) => { pluck(m, t, d * beat, 0.32); t += d * beat; });
for (let bar = 0; bar < totalBeats / 4; bar++) {
  const c = chords[bar % 4];
  c.forEach((m, k) => pluck(m, bar * 4 * beat + k * beat * 0.5, beat, 0.12));
  pluck(c[0], bar * 4 * beat + 2 * beat, beat, 0.1);
}

// Normalisasi + fade out
let peak = 0; for (const v of buf) peak = Math.max(peak, Math.abs(v));
const fade = Math.floor(1.5 * rate);
const pcm = Buffer.alloc(buf.length * 2);
for (let i = 0; i < buf.length; i++) {
  let v = (buf[i] / peak) * 0.8;
  if (i > buf.length - fade) v *= (buf.length - i) / fade;
  pcm.writeInt16LE(Math.round(v * 32767), i * 2);
}
const header = Buffer.alloc(44);
header.write('RIFF', 0); header.writeUInt32LE(36 + pcm.length, 4); header.write('WAVE', 8);
header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
header.writeUInt32LE(rate, 24); header.writeUInt32LE(rate * 2, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
header.write('data', 36); header.writeUInt32LE(pcm.length, 40);

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'audio');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'placeholder-melody.wav'), Buffer.concat([header, pcm]));
console.log(`OK: ${seconds.toFixed(1)} detik, ${(pcm.length / 1024).toFixed(0)} KB`);
