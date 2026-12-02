import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REMOTION_ROOT = path.resolve(__dirname, '..');
const CLIPS_DIR = path.join(REMOTION_ROOT, 'public', 'clips');
const FFMPEG = path.join(
  REMOTION_ROOT,
  'node_modules',
  '@remotion',
  'compositor-linux-x64-gnu',
  'ffmpeg'
);

const SR = 48000;
const TOTAL_SEC = 30.0;
const TOTAL_FRAMES = Math.floor(SR * TOTAL_SEC);
const outL = new Float32Array(TOTAL_FRAMES);
const outR = new Float32Array(TOTAL_FRAMES);

// Trilha Ambient Piano/Synth em -24 dB + SFX precisos nos eventos reais da UI
const CHORDS = [
  { start: 0.0, end: 8.6, freqs: [110.0, 164.81, 220.0, 261.63, 329.63] },
  { start: 8.6, end: 15.8, freqs: [87.31, 174.61, 220.0, 261.63, 349.23] },
  { start: 15.8, end: 21.4, freqs: [130.81, 196.0, 246.94, 293.66, 392.0] },
  { start: 21.4, end: 25.8, freqs: [82.41, 164.81, 246.94, 329.63] },
  { start: 25.8, end: 30.0, freqs: [110.0, 164.81, 220.0, 261.63, 329.63, 523.25] },
];

for (const chord of CHORDS) {
  const s0 = Math.floor(chord.start * SR);
  const s1 = Math.min(TOTAL_FRAMES, Math.floor(chord.end * SR));
  const len = s1 - s0;
  const att = Math.floor(0.65 * SR);
  const rel = Math.floor(0.8 * SR);
  for (let i = 0; i < len; i++) {
    const idx = s0 + i;
    const t = idx / SR;
    let env = 1.0;
    if (i < att) env = 0.5 * (1 - Math.cos((Math.PI * i) / att));
    if (i > len - rel) env *= 0.5 * (1 - Math.cos((Math.PI * (len - i)) / rel));
    if (t < 0.6) env *= t / 0.6;
    if (t > 28.4) env *= Math.max(0, (30.0 - t) / 1.6);

    let l = 0;
    let r = 0;
    for (let k = 0; k < chord.freqs.length; k++) {
      const f = chord.freqs[k];
      const w = 1 / Math.pow(k + 1, 0.55);
      l += Math.sin(2 * Math.PI * f * t) * w;
      r += Math.sin(2 * Math.PI * f * 1.0015 * t + 0.35) * w;
    }
    outL[idx] += (l / 3.0) * 0.062 * env;
    outR[idx] += (r / 3.0) * 0.062 * env;
  }
}

let seed = 42;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 1073741823.5 - 1;
}

function addWhoosh(timeSec, durSec = 0.24, amp = 0.048) {
  const s0 = Math.floor(timeSec * SR);
  const len = Math.floor(durSec * SR);
  let lpL = 0;
  let lpR = 0;
  for (let i = 0; i < len && s0 + i < TOTAL_FRAMES; i++) {
    const p = i / len;
    const env = Math.sin(Math.PI * p) ** 1.5;
    const c = 0.035 + 0.085 * Math.sin(Math.PI * p);
    lpL += c * (rand() - lpL);
    lpR += c * (rand() - lpR);
    outL[s0 + i] += lpL * env * amp;
    outR[s0 + i] += lpR * env * amp;
  }
}

function addTick(timeSec, pitchHz = 1560, amp = 0.045) {
  const s0 = Math.floor(timeSec * SR);
  const len = Math.floor(0.035 * SR);
  for (let i = 0; i < len && s0 + i < TOTAL_FRAMES; i++) {
    const dt = i / SR;
    const sig =
      (Math.sin(2 * Math.PI * pitchHz * dt) + 0.4 * Math.sin(4.2 * Math.PI * pitchHz * dt)) *
      Math.exp(-dt * 140) *
      amp;
    outL[s0 + i] += sig;
    outR[s0 + i] += sig;
  }
}

function addSubBloom(timeSec, amp = 0.07) {
  const s0 = Math.floor(timeSec * SR);
  const len = Math.floor(1.1 * SR);
  for (let i = 0; i < len && s0 + i < TOTAL_FRAMES; i++) {
    const dt = i / SR;
    const sig =
      (Math.sin(2 * Math.PI * 55 * dt) + 0.5 * Math.sin(2 * Math.PI * 110 * dt)) *
      Math.min(1, dt / 0.06) *
      Math.exp(-dt * 3.0) *
      amp;
    outL[s0 + i] += sig;
    outR[s0 + i] += sig;
  }
}

// Eventos sincronizados às interações reais de UI:
addSubBloom(1.2, 0.068);       // Logo acende aos 1.2s
addWhoosh(2.75, 0.25, 0.048);  // Entrada Cena 2 (Edital)
[3.25, 3.41, 3.57, 3.73].forEach((t, i) => addTick(t, 1400 + i * 90, 0.032)); // Tópicos do edital
addWhoosh(8.55, 0.25, 0.048);  // Entrada Cena 3 (Simulador)
addTick(9.15, 1650, 0.045);    // Grifar ativado
addTick(10.05, 1280, 0.045);   // Riscar alternativa CERTO
addTick(10.45, 1780, 0.045);   // Selecionar ERRADO + Certeza Alta
addSubBloom(11.25, 0.055);     // Diagnóstico Pegadinha Desmontada surge
addWhoosh(15.75, 0.25, 0.048); // Entrada Cena 4 (Modo Revanche + SRS)
addWhoosh(17.95, 0.22, 0.042); // Giro 3D do Flashcard SM-2
addTick(19.6, 1860, 0.045);    // Avaliação "Bom • 7 dias"
addWhoosh(21.35, 0.25, 0.048); // Entrada Cena 5 (Psicometria TRI)
addTick(23.0, 1680, 0.042);    // Troca Cebraspe -> FGV
addWhoosh(25.75, 0.28, 0.052); // Entrada Cena 6 (Encerramento)
addSubBloom(26.4, 0.072);      // Card @argus_education surge

const pcmBytes = TOTAL_FRAMES * 4;
const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + pcmBytes, 4);
header.write('WAVE', 8);
header.write('fmt ', 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(pcmBytes, 40);

const pcm = Buffer.alloc(pcmBytes);
for (let i = 0; i < TOTAL_FRAMES; i++) {
  const c = (v) => Math.max(-32767, Math.min(32767, Math.round(Math.tanh(v) * 32000)));
  pcm.writeInt16LE(c(outL[i]), i * 4);
  pcm.writeInt16LE(c(outR[i]), i * 4 + 2);
}

const tmpWav = '/tmp/argus_bgm_v2.wav';
const outMp3 = path.join(CLIPS_DIR, 'bgm-v2.mp3');
fs.writeFileSync(tmpWav, Buffer.concat([header, pcm]));
execFileSync(FFMPEG, ['-y', '-i', tmpWav, '-c:a', 'libmp3lame', '-b:a', '256k', outMp3]);
fs.rmSync(tmpWav, { force: true });
console.log('✓ BGM + UI SFX v2 generated:', outMp3, fs.statSync(outMp3).size);
