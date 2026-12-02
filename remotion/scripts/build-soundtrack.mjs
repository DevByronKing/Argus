import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REMOTION_ROOT = path.resolve(__dirname, '..');
const PROJECT_ROOT = path.resolve(REMOTION_ROOT, '..');
const CLIPS_DIR = path.join(REMOTION_ROOT, 'public', 'clips');

function findFfmpeg() {
  const candidate = path.join(
    REMOTION_ROOT,
    'node_modules',
    '@remotion',
    'compositor-linux-x64-gnu',
    'ffmpeg'
  );
  if (fs.existsSync(candidate)) return candidate;
  throw new Error('FFmpeg binary not found in remotion/node_modules');
}

const FFMPEG = findFfmpeg();
const RAW_MP3 = path.join(CLIPS_DIR, 'elevenlabs-source.mp3');
const TMP_WAV = '/tmp/argus_vo_48k.wav';
const OUT_WAV = '/tmp/argus_master_48s.wav';
const OUT_MP3 = path.join(CLIPS_DIR, 'master-soundtrack.mp3');

execFileSync(FFMPEG, [
  '-y',
  '-i',
  RAW_MP3,
  '-ar',
  '48000',
  '-ac',
  '2',
  '-c:a',
  'pcm_s16le',
  TMP_WAV,
]);

const wavFile = fs.readFileSync(TMP_WAV);
let dataOffset = 44;
for (let i = 12; i < Math.min(wavFile.length - 8, 512); i++) {
  if (
    wavFile[i] === 0x64 &&
    wavFile[i + 1] === 0x61 &&
    wavFile[i + 2] === 0x74 &&
    wavFile[i + 3] === 0x61
  ) {
    dataOffset = i + 8;
    break;
  }
}
const rawPcm = wavFile.subarray(dataOffset);
const SR = 48000;
const TOTAL_SEC = 48.0;
const TOTAL_FRAMES = Math.floor(SR * TOTAL_SEC);

const inSamplesCount = Math.floor(rawPcm.length / 4);
const voLeft = new Float32Array(inSamplesCount);
const voRight = new Float32Array(inSamplesCount);
for (let i = 0; i < inSamplesCount; i++) {
  voLeft[i] = rawPcm.readInt16LE(i * 4) / 32768;
  voRight[i] = rawPcm.readInt16LE(i * 4 + 2) / 32768;
}

const outL = new Float32Array(TOTAL_FRAMES);
const outR = new Float32Array(TOTAL_FRAMES);

// 1. Alinhamento cirúrgico dos 9 blocos do ElevenLabs com as 7 cenas de 48s
const VO_SEGMENTS = [
  { srcStart: 0.0, srcEnd: 12.85, dstStart: 0.2 },    // Cena 1 [0.0s-13.0s]: Logo Reveal
  { srcStart: 13.02, srcEnd: 15.42, dstStart: 13.35 }, // Cena 2 [13.0s-17.5s]: Paleta de Cores
  { srcStart: 15.56, srcEnd: 18.25, dstStart: 17.85 }, // Cena 3 [17.5s-22.0s]: Tipografia
  { srcStart: 18.42, srcEnd: 20.72, dstStart: 22.3 },  // Cena 4 [22.0s-27.6s]: Ícones e Pattern
  { srcStart: 20.88, srcEnd: 22.46, dstStart: 27.8 },  // Cena 5.1 [27.6s-30.3s]: Questão Revisada
  { srcStart: 22.56, srcEnd: 24.28, dstStart: 30.5 },  // Cena 5.2 [30.3s-33.0s]: Banca Decifrada
  { srcStart: 24.44, srcEnd: 26.22, dstStart: 35.9 },  // Cena 5.4 [35.7s-38.4s]: A Marca Vira Rotina
  { srcStart: 26.38, srcEnd: 29.38, dstStart: 38.75 }, // Cena 6 [38.4s-43.2s]: Grid @argus
  { srcStart: 29.56, srcEnd: 33.38, dstStart: 43.5 },  // Cena 7 [43.2s-48.0s]: Argus Encerramento
];

for (const seg of VO_SEGMENTS) {
  const s0 = Math.max(0, Math.floor(seg.srcStart * SR));
  const s1 = Math.min(inSamplesCount, Math.floor(seg.srcEnd * SR));
  const len = s1 - s0;
  const d0 = Math.floor(seg.dstStart * SR);
  const fadeInLen = Math.floor(0.028 * SR);
  const fadeOutLen = Math.floor(0.042 * SR);

  for (let i = 0; i < len; i++) {
    const dstIdx = d0 + i;
    if (dstIdx >= TOTAL_FRAMES) break;
    let env = 1.0;
    if (i < fadeInLen) {
      env = 0.5 * (1 - Math.cos((Math.PI * i) / fadeInLen));
    } else if (i > len - fadeOutLen) {
      const rem = len - i;
      env = 0.5 * (1 - Math.cos((Math.PI * rem) / fadeOutLen));
    }
    outL[dstIdx] += voLeft[s0 + i] * env * 1.02;
    outR[dstIdx] += voRight[s0 + i] * env * 1.02;
  }
}

// 2. Trilha Ambient Piano / Warm Synth Pad (-24 dB = ~0.063 amplitude)
const CHORDS = [
  { start: 0.0, end: 13.0, freqs: [110.0, 164.81, 220.0, 261.63, 329.63, 493.88] },   // Am9
  { start: 13.0, end: 22.0, freqs: [87.31, 174.61, 220.0, 261.63, 329.63, 440.0] },   // Fmaj9
  { start: 22.0, end: 33.0, freqs: [130.81, 196.0, 246.94, 293.66, 392.0] },          // Cmaj9
  { start: 33.0, end: 43.2, freqs: [82.41, 164.81, 246.94, 293.66, 369.99] },         // Em9
  { start: 43.2, end: 48.0, freqs: [110.0, 164.81, 220.0, 261.63, 329.63, 523.25] },  // Am(add9) resolve
];

const BGM_AMP = 0.058; // -24.7 dB calmo e arquitetônico

for (const chord of CHORDS) {
  const startIdx = Math.floor(chord.start * SR);
  const endIdx = Math.min(TOTAL_FRAMES, Math.floor(chord.end * SR));
  const durSamples = endIdx - startIdx;
  const attack = Math.floor(0.95 * SR);
  const release = Math.floor(1.15 * SR);

  for (let i = 0; i < durSamples; i++) {
    const idx = startIdx + i;
    const t = idx / SR;
    let env = 1.0;
    if (i < attack) env = 0.5 * (1 - Math.cos((Math.PI * i) / attack));
    if (i > durSamples - release) {
      const rem = durSamples - i;
      env *= 0.5 * (1 - Math.cos((Math.PI * rem) / release));
    }
    // Fade global suave na abertura e encerramento
    if (t < 1.2) env *= t / 1.2;
    if (t > 46.2) env *= Math.max(0, (48.0 - t) / 1.8);

    let sumL = 0;
    let sumR = 0;
    for (let k = 0; k < chord.freqs.length; k++) {
      const f = chord.freqs[k];
      const detune = (k % 2 === 0 ? 1.0015 : 0.9985);
      const slowMod = 1 + 0.08 * Math.sin(2 * Math.PI * (0.14 + k * 0.03) * t);
      const sL = Math.sin(2 * Math.PI * f * t) + 0.22 * Math.sin(4 * Math.PI * f * t);
      const sR = Math.sin(2 * Math.PI * f * detune * t + 0.4) + 0.22 * Math.sin(4 * Math.PI * f * detune * t);
      const weight = 1 / Math.pow(k + 1, 0.55);
      sumL += sL * weight * slowMod;
      sumR += sR * weight * slowMod;
    }
    outL[idx] += (sumL / 3.2) * BGM_AMP * env;
    outR[idx] += (sumR / 3.2) * BGM_AMP * env;
  }
}

// Notas suaves de piano feltro nos inícios de cena (-24 dB)
const FELT_NOTES = [
  { time: 0.25, freq: 440.0 },
  { time: 6.0, freq: 523.25 },
  { time: 13.0, freq: 349.23 },
  { time: 17.5, freq: 440.0 },
  { time: 22.0, freq: 392.0 },
  { time: 27.6, freq: 523.25 },
  { time: 33.0, freq: 493.88 },
  { time: 38.4, freq: 587.33 },
  { time: 43.2, freq: 440.0 },
];

for (const note of FELT_NOTES) {
  const s0 = Math.floor(note.time * SR);
  const dur = Math.floor(2.8 * SR);
  for (let i = 0; i < dur && s0 + i < TOTAL_FRAMES; i++) {
    const dt = i / SR;
    const env = Math.min(1, dt / 0.018) * Math.exp(-dt * 1.9);
    const sig =
      (Math.sin(2 * Math.PI * note.freq * dt) +
        0.3 * Math.sin(4 * Math.PI * note.freq * dt) * Math.exp(-dt * 4)) *
      0.042 *
      env;
    outL[s0 + i] += sig * 0.95;
    outR[s0 + i] += sig * 1.05;
  }
}

// 3. Sound Design Sutil: Whooshes nas faixas de cor/transições & Ticks na tipografia e grade de ícones
let seed = 1337;
function randWhite() {
  seed = (seed * 16807) % 2147483647;
  return (seed / 1073741823.5) - 1;
}

function addSoftWhoosh(timeSec, durSec = 0.28, amp = 0.045, panDir = 1) {
  const s0 = Math.floor(timeSec * SR);
  const len = Math.floor(durSec * SR);
  let lpL = 0;
  let lpR = 0;
  for (let i = 0; i < len && s0 + i < TOTAL_FRAMES; i++) {
    const p = i / len;
    const env = Math.sin(Math.PI * p) ** 1.6;
    const cutoff = 0.03 + 0.09 * Math.sin(Math.PI * p);
    lpL += cutoff * (randWhite() - lpL);
    lpR += cutoff * (randWhite() - lpR);
    const pan = 0.5 + 0.35 * panDir * (p - 0.5);
    outL[s0 + i] += lpL * env * amp * (1 - pan * 0.4);
    outR[s0 + i] += lpR * env * amp * (0.6 + pan * 0.4);
  }
}

function addSubtleTick(timeSec, pitchHz = 1480, amp = 0.042) {
  const s0 = Math.floor(timeSec * SR);
  const len = Math.floor(0.036 * SR);
  for (let i = 0; i < len && s0 + i < TOTAL_FRAMES; i++) {
    const dt = i / SR;
    const env = Math.exp(-dt * 145);
    const sig =
      (Math.sin(2 * Math.PI * pitchHz * dt) +
        0.45 * Math.sin(2 * Math.PI * pitchHz * 2.1 * dt)) *
      env *
      amp;
    outL[s0 + i] += sig;
    outR[s0 + i] += sig;
  }
}

function addSubBloom(timeSec, amp = 0.065) {
  const s0 = Math.floor(timeSec * SR);
  const len = Math.floor(1.4 * SR);
  for (let i = 0; i < len && s0 + i < TOTAL_FRAMES; i++) {
    const dt = i / SR;
    const env = Math.min(1, dt / 0.08) * Math.exp(-dt * 2.6);
    const sig =
      (Math.sin(2 * Math.PI * 55 * dt) + 0.5 * Math.sin(2 * Math.PI * 110 * dt)) *
      env *
      amp;
    outL[s0 + i] += sig;
    outR[s0 + i] += sig;
  }
}

// Sub-blooms quando o diamante ciano acende
addSubBloom(10.6, 0.06);
addSubBloom(43.45, 0.068);

// 4 Whooshes leves nas faixas horizontais da Paleta de Cores (Cena 2: 13.0s)
addSoftWhoosh(13.0, 0.3, 0.052, 1);
addSoftWhoosh(13.34, 0.28, 0.048, -1);
addSoftWhoosh(13.68, 0.28, 0.048, 1);
addSoftWhoosh(14.02, 0.28, 0.048, -1);

// Transições suaves entre cenas
addSoftWhoosh(17.46, 0.26, 0.038, 1);
addSoftWhoosh(27.56, 0.28, 0.044, -1);
addSoftWhoosh(30.26, 0.22, 0.034, 1);
addSoftWhoosh(32.96, 0.22, 0.034, -1);
addSoftWhoosh(35.66, 0.25, 0.038, 1);
addSoftWhoosh(38.36, 0.3, 0.044, -1);

// Ticks sutis nos pesos da tipografia (Cena 3)
[17.65, 18.2, 18.75, 19.3].forEach((t, idx) => addSubtleTick(t, 1320 + idx * 110, 0.032));

// Ticks cristalinos nos 6 ícones minimalistas e expansão da grade 3x4 (Cena 4)
[22.04, 22.4, 22.76, 23.12, 23.48, 23.84].forEach((t, idx) =>
  addSubtleTick(t, 1520 + (idx % 3) * 140, 0.04)
);
[24.22, 24.32, 24.42, 24.52].forEach((t, idx) =>
  addSubtleTick(t, 1760 + idx * 120, 0.032)
);

// Escreve PCM 16-bit com soft limiter de segurança (-0.5 dB ceiling)
const pcmByteLen = TOTAL_FRAMES * 4;
const wavHeader = Buffer.alloc(44);
wavHeader.write('RIFF', 0);
wavHeader.writeUInt32LE(36 + pcmByteLen, 4);
wavHeader.write('WAVE', 8);
wavHeader.write('fmt ', 12);
wavHeader.writeUInt32LE(16, 16);
wavHeader.writeUInt16LE(1, 20);
wavHeader.writeUInt16LE(2, 22);
wavHeader.writeUInt32LE(SR, 24);
wavHeader.writeUInt32LE(SR * 4, 28);
wavHeader.writeUInt16LE(4, 32);
wavHeader.writeUInt16LE(16, 34);
wavHeader.write('data', 36);
wavHeader.writeUInt32LE(pcmByteLen, 40);

const outBuf = Buffer.alloc(pcmByteLen);
for (let i = 0; i < TOTAL_FRAMES; i++) {
  const clampSample = (v) => {
    const soft = Math.tanh(v * 0.95);
    return Math.max(-32767, Math.min(32767, Math.round(soft * 32000)));
  };
  outBuf.writeInt16LE(clampSample(outL[i]), i * 4);
  outBuf.writeInt16LE(clampSample(outR[i]), i * 4 + 2);
}

fs.writeFileSync(OUT_WAV, Buffer.concat([wavHeader, outBuf]));

execFileSync(FFMPEG, [
  '-y',
  '-i',
  OUT_WAV,
  '-c:a',
  'libmp3lame',
  '-b:a',
  '256k',
  OUT_MP3,
]);

fs.rmSync(TMP_WAV, { force: true });
fs.rmSync(OUT_WAV, { force: true });
console.log('✓ Master soundtrack generated at:', OUT_MP3, fs.statSync(OUT_MP3).size, 'bytes');
