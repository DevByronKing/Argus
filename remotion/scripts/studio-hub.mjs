import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REMOTION_ROOT = path.resolve(__dirname, '..');
const CLIPS_DIR = path.join(REMOTION_ROOT, 'public', 'clips');
const OUT_DIR = path.join(REMOTION_ROOT, 'out');
const OUTPUT_VIDEO = path.join(OUT_DIR, 'argus-manifesto-1080x1920.mp4');

fs.mkdirSync(CLIPS_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const HUB_PORT = 3002;
const GZIP_STUDIO_PORT = 3003;
const INTERNAL_STUDIO_PORT = 3012;
const MAX_VIDEO_RANGE_CHUNK = 1024 * 1024; // 1 MB por resposta Range 206 para nunca truncar no proxy

const SLOT_FILES = {
  voiceover: 'voiceover.mp3',
  slot1: 'slot-1.mp4',
  slot2: 'slot-2.mp4',
  slot3: 'slot-3.mp4',
  bgm: 'bgm.mp3',
};

let renderState = {
  running: false,
  progressText: 'Pronto para renderizar',
  percent: 0,
  lastFinishedAt: fs.existsSync(OUTPUT_VIDEO) ? new Date().toISOString() : null,
  error: null,
};

function listUploadedSlots() {
  const result = {};
  for (const [slot, filename] of Object.entries(SLOT_FILES)) {
    const full = path.join(CLIPS_DIR, filename);
    if (fs.existsSync(full)) {
      const stat = fs.statSync(full);
      result[slot] = {
        filename,
        sizeBytes: stat.size,
        updatedAt: stat.mtime.toISOString(),
      };
    } else {
      result[slot] = null;
    }
  }
  const hasOutput = fs.existsSync(OUTPUT_VIDEO);
  return {
    slots: result,
    outputVideo: hasOutput
      ? {
          sizeBytes: fs.statSync(OUTPUT_VIDEO).size,
          updatedAt: fs.statSync(OUTPUT_VIDEO).mtime.toISOString(),
        }
      : null,
    renderState,
  };
}

function writeSlotChunk(slot, index, buf) {
  const filename = SLOT_FILES[slot];
  if (!filename) return false;
  const targetPath = path.join(CLIPS_DIR, filename);
  if (index === 0) {
    fs.writeFileSync(targetPath, buf);
  } else {
    fs.appendFileSync(targetPath, buf);
  }
  return true;
}

function startRenderJob() {
  if (renderState.running) return false;
  const props = { clips: {} };
  if (fs.existsSync(path.join(CLIPS_DIR, SLOT_FILES.slot1))) {
    props.clips.slot1 = `clips/${SLOT_FILES.slot1}`;
  }
  if (fs.existsSync(path.join(CLIPS_DIR, SLOT_FILES.slot2))) {
    props.clips.slot2 = `clips/${SLOT_FILES.slot2}`;
  }
  if (fs.existsSync(path.join(CLIPS_DIR, SLOT_FILES.slot3))) {
    props.clips.slot3 = `clips/${SLOT_FILES.slot3}`;
  }
  if (fs.existsSync(path.join(CLIPS_DIR, SLOT_FILES.voiceover))) {
    props.voiceoverSrc = `clips/${SLOT_FILES.voiceover}`;
  }
  if (fs.existsSync(path.join(CLIPS_DIR, SLOT_FILES.bgm))) {
    props.bgmSrc = `clips/${SLOT_FILES.bgm}`;
  }

  console.log('[STUDIO-HUB] Starting Remotion render with props:', JSON.stringify(props));

  renderState = {
    running: true,
    progressText: 'Empacotando cenas Remotion...',
    percent: 3,
    lastFinishedAt: renderState.lastFinishedAt,
    error: null,
  };

  const args = [
    'remotion',
    'render',
    'ArgusManifesto',
    OUTPUT_VIDEO,
    '--codec=h264',
    '--crf=18',
    '--browser-executable=/usr/bin/google-chrome',
    `--props=${JSON.stringify(props)}`,
  ];

  const child = spawn('npx', args, {
    cwd: REMOTION_ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const handleChunk = (buf) => {
    const text = buf.toString('utf8');
    const lines = text.split(/[\r\n]+/).filter(Boolean);
    for (const line of lines) {
      const mRender = line.match(/Rendered\s+(\d+)\/(\d+)/);
      const mEncode = line.match(/Encoded\s+(\d+)\/(\d+)/);
      const mBundle = line.match(/Bundling\s+(\d+)%/);
      if (mBundle) {
        renderState.progressText = `Empacotando (${mBundle[1]}%)...`;
        renderState.percent = Math.min(10, Math.round(Number(mBundle[1]) * 0.1));
      } else if (mRender) {
        const cur = Number(mRender[1]);
        const tot = Number(mRender[2]) || 1440;
        renderState.percent = 10 + Math.round((cur / tot) * 82);
        renderState.progressText = `Renderizando frame ${cur} de ${tot}...`;
      } else if (mEncode) {
        const cur = Number(mEncode[1]);
        const tot = Number(mEncode[2]) || 1440;
        renderState.percent = 92 + Math.round((cur / tot) * 8);
        renderState.progressText = `Codificando MP4 (${cur}/${tot})...`;
      }
    }
  };

  child.stdout.on('data', handleChunk);
  child.stderr.on('data', handleChunk);

  child.on('close', (code) => {
    console.log('[STUDIO-HUB] Render finished with code:', code);
    if (code === 0) {
      renderState = {
        running: false,
        progressText: 'Vídeo final renderizado com sucesso!',
        percent: 100,
        lastFinishedAt: new Date().toISOString(),
        error: null,
      };
    } else {
      renderState = {
        running: false,
        progressText: 'Falha na renderização',
        percent: 0,
        lastFinishedAt: renderState.lastFinishedAt,
        error: `Processo finalizou com código ${code}`,
      };
    }
  });

  return true;
}

const HTML_UI = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Argus — Estúdio do Vídeo Manifesto (9:16)</title>
  <style>
    :root {
      --bg: #090D16;
      --card: #111827;
      --elevated: #1E293B;
      --border: #1F2937;
      --primary: #4338CA;
      --primary-light: #818CF8;
      --accent: #047857;
      --accent-light: #34D399;
      --cyan: #38BDF8;
      --rose: #F87171;
      --text: #F9FAFB;
      --muted: #94A3B8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      padding: 16px;
      line-height: 1.45;
    }
    .wrap { max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }
    .header {
      display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;
      padding: 14px 18px; background: var(--card); border: 1px solid var(--border); border-radius: 16px;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .badge {
      font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
      padding: 4px 10px; border-radius: 999px; background: rgba(52,211,153,0.14); color: var(--accent-light);
      border: 1px solid rgba(52,211,153,0.35);
    }
    h1 { font-size: 17px; font-weight: 800; letter-spacing: -0.02em; }
    .sub { font-size: 12px; color: var(--muted); }
    .grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 16px; }
    @media (max-width: 780px) { .grid { grid-template-columns: 1fr; } }
    .panel {
      background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 16px;
      display: flex; flex-direction: column; gap: 12px;
    }
    .drop-all {
      position: relative; overflow: hidden;
      border: 2px dashed rgba(56,189,248,0.65); background: rgba(67,56,202,0.16);
      border-radius: 14px; padding: 20px 16px; text-align: center; cursor: pointer; transition: 0.15s;
    }
    .drop-all:hover { border-color: var(--accent-light); background: rgba(56,189,248,0.18); }
    .drop-all strong { display: block; font-size: 15px; margin-bottom: 4px; color: #fff; pointer-events: none; }
    .drop-all span { font-size: 12px; color: var(--muted); pointer-events: none; }
    .overlay-file-input {
      position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; z-index: 5;
    }
    .slot-list { display: flex; flex-direction: column; gap: 8px; }
    .slot {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 10px 12px; background: rgba(30,41,59,0.55); border: 1px solid var(--border); border-radius: 12px;
    }
    .slot-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .slot-title { font-size: 13px; font-weight: 700; color: #fff; }
    .slot-status { font-size: 12px; color: var(--muted); }
    .slot-status.ok { color: var(--accent-light); font-weight: 700; }
    .slot-status.err { color: var(--rose); font-weight: 700; }
    .btn-pick {
      position: relative; overflow: hidden;
      min-height: 40px; padding: 0 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.18);
      background: var(--elevated); color: #fff; font-size: 12px; font-weight: 700; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; white-space: nowrap; flex-shrink: 0;
    }
    .btn-pick:hover { border-color: var(--cyan); }
    .btn-primary {
      min-height: 50px; width: 100%; border-radius: 12px; border: none;
      background: linear-gradient(135deg, #047857, #059669); color: #fff;
      font-size: 14px; font-weight: 800; cursor: pointer; transition: 0.15s;
    }
    .btn-primary:hover { filter: brightness(1.08); }
    .btn-primary:disabled { opacity: 0.55; cursor: not-allowed; }
    .progress-wrap {
      display: flex; flex-direction: column; gap: 6px; padding: 12px; border-radius: 12px;
      background: #0B101B; border: 1px solid var(--border);
    }
    .bar-bg { height: 8px; border-radius: 999px; background: var(--elevated); overflow: hidden; }
    .bar-fill { height: 100%; width: 0%; background: linear-gradient(90deg, var(--cyan), var(--accent-light)); transition: width 0.2s; }
    .notice {
      font-size: 12px; padding: 10px 12px; border-radius: 10px;
      background: rgba(56,189,248,0.1); border: 1px solid rgba(56,189,248,0.28); color: #E2E8F0;
    }
    video {
      width: 100%; max-height: 490px; border-radius: 14px; background: #000;
      border: 1px solid var(--border);
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="header">
      <div class="brand">
        <svg width="36" height="36" viewBox="0 0 100 100" fill="none">
          <rect x="2" y="2" width="96" height="96" rx="24" fill="#080C14" stroke="#334155" stroke-width="2.5"/>
          <path d="M50 18 L83 76 L56.2 63.2 L59.8 56.5 L61.5 59.5 L69 63.5 L50 31 L31 63.5 L38.5 59.5 L40.2 56.5 L43.8 63.2 L17 76 Z" fill="#FFFFFF"/>
          <path d="M50 38.5 L58 53 L50 67.5 L42 53 Z" fill="#38BDF8"/>
        </svg>
        <div>
          <h1>Argus — Estúdio do Vídeo Manifesto (v2 • Upload JSON)</h1>
          <div class="sub">Clique nos botões abaixo para selecionar seus arquivos (não arraste por cima do chat)</div>
        </div>
      </div>
      <span class="badge" id="uploadedCounter">0 / 4 mídias salvas</span>
    </div>

    <div class="grid">
      <div class="panel">
        <div class="drop-all" id="dropZone">
          <input class="overlay-file-input" id="multiInput" type="file" multiple accept="audio/*,video/*,.mp3,.wav,.m4a,.mp4,.mov,.webm" />
          <strong>CLIQUE AQUI para selecionar o .mp3 + os 3 .mp4 juntos</strong>
          <span>Use a janela de arquivos do sistema (evita o bloqueio de arrastar do chat)</span>
        </div>

        <div class="slot-list">
          <div class="slot">
            <div class="slot-info">
              <span class="slot-title">1. Narração ElevenLabs (.mp3 / .wav)</span>
              <span class="slot-status" id="st-voiceover">Não enviado</span>
            </div>
            <div class="btn-pick">
              Selecionar Áudio
              <input class="overlay-file-input" type="file" data-slot="voiceover" accept="audio/*,.mp3,.wav,.m4a" />
            </div>
          </div>

          <div class="slot">
            <div class="slot-info">
              <span class="slot-title">2. Clipe Slot 1 — Edital / Mesa (.mp4)</span>
              <span class="slot-status" id="st-slot1">Não enviado (usando mesa padrão)</span>
            </div>
            <div class="btn-pick">
              Selecionar MP4
              <input class="overlay-file-input" type="file" data-slot="slot1" accept="video/*,.mp4,.mov,.webm" />
            </div>
          </div>

          <div class="slot">
            <div class="slot-info">
              <span class="slot-title">3. Clipe Slot 2 — Psicometria TRI (.mp4)</span>
              <span class="slot-status" id="st-slot2">Não enviado</span>
            </div>
            <div class="btn-pick">
              Selecionar MP4
              <input class="overlay-file-input" type="file" data-slot="slot2" accept="video/*,.mp4,.mov,.webm" />
            </div>
          </div>

          <div class="slot">
            <div class="slot-info">
              <span class="slot-title">4. Clipe Slot 3 — Modo Foco Zen (.mp4)</span>
              <span class="slot-status" id="st-slot3">Não enviado</span>
            </div>
            <div class="btn-pick">
              Selecionar MP4
              <input class="overlay-file-input" type="file" data-slot="slot3" accept="video/*,.mp4,.mov,.webm" />
            </div>
          </div>

          <div class="slot">
            <div class="slot-info">
              <span class="slot-title">5. Trilha Ambient Opcional (-24 dB)</span>
              <span class="slot-status" id="st-bgm">Opcional</span>
            </div>
            <div class="btn-pick">
              Selecionar Trilha
              <input class="overlay-file-input" type="file" data-slot="bgm" accept="audio/*,.mp3,.wav,.m4a" />
            </div>
          </div>
        </div>

        <div class="progress-wrap">
          <div style="display:flex;justify-content:space-between;font-size:12px;gap:8px;">
            <span id="progLabel">1º Passo: selecione seus arquivos acima</span>
            <span id="progPct" style="color:var(--cyan);font-weight:700;">0%</span>
          </div>
          <div class="bar-bg"><div class="bar-fill" id="progBar"></div></div>
        </div>

        <button class="btn-primary" id="renderBtn" type="button">
          Montar &amp; Renderizar Vídeo Final com as Mídias Salvas
        </button>

        <div class="notice">
          Assim que os slots ficarem verdes (<strong>✓ Salvo</strong>), você também pode simplesmente avisar <strong>"subi"</strong> no chat que eu gero o link direto de download externo para você!
        </div>
      </div>

      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:14px;">Preview Renderizado (9:16)</strong>
          <span id="videoMeta" style="font-size:12px;color:var(--muted);">Carregando...</span>
        </div>
        <video id="vidPlayer" controls playsinline preload="metadata" src="/video"></video>
        <div class="notice" id="dlHint">
          Para baixar no PC/celular sem bloqueio de iframe, avise no chat após enviar as mídias que publico o link direto de 1 clique no seu GitHub Release.
        </div>
      </div>
    </div>
  </div>

  <script>
    const POST_CHUNK_BYTES = 24 * 1024; // 24 KB (~32 KB JSON) — passa em qualquer proxy HTTP
    const GET_CHUNK_BYTES = 1500;       // Fallback via GET query string caso POST com body falhe
    const progLabel = document.getElementById('progLabel');
    const progPct = document.getElementById('progPct');
    const progBar = document.getElementById('progBar');
    const renderBtn = document.getElementById('renderBtn');
    const vidPlayer = document.getElementById('vidPlayer');
    const uploadedCounter = document.getElementById('uploadedCounter');
    let wasRendering = false;
    let savedCount = 0;

    function fmtMB(bytes) {
      return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    function bufToBase64(buffer) {
      const bytes = new Uint8Array(buffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    }

    async function refreshStatus() {
      try {
        const res = await fetch('/api/status?t=' + Date.now());
        const data = await res.json();
        const labels = {
          voiceover: 'st-voiceover',
          slot1: 'st-slot1',
          slot2: 'st-slot2',
          slot3: 'st-slot3',
          bgm: 'st-bgm',
        };
        let count = 0;
        for (const [k, elId] of Object.entries(labels)) {
          const el = document.getElementById(elId);
          const info = data.slots[k];
          if (info) {
            if (k !== 'bgm') count++;
            el.textContent = '✓ Salvo no servidor (' + fmtMB(info.sizeBytes) + ')';
            el.className = 'slot-status ok';
          }
        }
        savedCount = count;
        uploadedCounter.textContent = count + ' / 4 mídias salvas';

        if (data.outputVideo) {
          document.getElementById('videoMeta').textContent = fmtMB(data.outputVideo.sizeBytes);
        }
        if (data.renderState.running) {
          wasRendering = true;
          renderBtn.disabled = true;
          progLabel.textContent = data.renderState.progressText;
          progPct.textContent = data.renderState.percent + '%';
          progBar.style.width = data.renderState.percent + '%';
        } else {
          renderBtn.disabled = false;
          if (wasRendering && data.renderState.percent === 100) {
            wasRendering = false;
            progLabel.textContent = data.renderState.progressText;
            progPct.textContent = '100%';
            progBar.style.width = '100%';
            vidPlayer.src = '/video?t=' + Date.now();
          }
        }
      } catch (e) {}
    }

    async function sendChunkWithFallback(slot, index, arrayBuf) {
      const b64 = bufToBase64(arrayBuf);
      try {
        const r = await fetch('/api/upload-json', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slot, index, b64 }),
        });
        if (r.ok) return;
      } catch (err) {
        // Fallback para micro-blocos GET se o proxy bloquear POST body
      }

      // Fallback GET
      const view = new Uint8Array(arrayBuf);
      let subOffset = 0;
      let subIdx = index === 0 ? 0 : 1;
      while (subOffset < view.byteLength) {
        const slice = view.slice(subOffset, Math.min(view.byteLength, subOffset + GET_CHUNK_BYTES));
        const subB64 = encodeURIComponent(bufToBase64(slice.buffer));
        const actualIdx = index === 0 && subOffset === 0 ? 0 : 1;
        const rg = await fetch('/api/upload-get?slot=' + encodeURIComponent(slot) + '&index=' + actualIdx + '&b64=' + subB64);
        if (!rg.ok) throw new Error('HTTP ' + rg.status + ' no envio GET');
        subOffset += GET_CHUNK_BYTES;
        subIdx++;
      }
    }

    async function uploadSingleFile(slot, file) {
      const statusEl = document.getElementById('st-' + slot);
      try {
        if (statusEl) {
          statusEl.textContent = 'Enviando ' + file.name + '...';
          statusEl.className = 'slot-status';
        }
        const totalChunks = Math.max(1, Math.ceil(file.size / POST_CHUNK_BYTES));
        for (let idx = 0; idx < totalChunks; idx++) {
          const start = idx * POST_CHUNK_BYTES;
          const slice = file.slice(start, Math.min(file.size, start + POST_CHUNK_BYTES));
          const buf = await slice.arrayBuffer();
          await sendChunkWithFallback(slot, idx, buf);

          const pct = Math.round(((idx + 1) / totalChunks) * 100);
          progLabel.textContent = 'Enviando ' + file.name + ' → ' + slot + '...';
          progPct.textContent = pct + '%';
          progBar.style.width = pct + '%';
        }
        progLabel.textContent = '✓ ' + file.name + ' salvo no servidor!';
        await refreshStatus();
      } catch (err) {
        const msg = err && err.message ? err.message : String(err);
        progLabel.textContent = 'Erro ao enviar ' + file.name + ': ' + msg;
        if (statusEl) {
          statusEl.textContent = 'Erro: ' + msg;
          statusEl.className = 'slot-status err';
        }
      }
    }

    document.querySelectorAll('input[data-slot]').forEach((inp) => {
      inp.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        await uploadSingleFile(inp.dataset.slot, file);
        inp.value = '';
      });
    });

    async function handleBatchFiles(fileList) {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      let videoIdx = 1;
      for (const f of files) {
        const lower = f.name.toLowerCase();
        if (f.type.startsWith('audio/') || lower.endsWith('.mp3') || lower.endsWith('.wav') || lower.endsWith('.m4a')) {
          await uploadSingleFile('voiceover', f);
        } else if (videoIdx <= 3) {
          await uploadSingleFile('slot' + videoIdx, f);
          videoIdx++;
        }
      }
    }

    const multiInput = document.getElementById('multiInput');
    multiInput.addEventListener('change', async (e) => {
      await handleBatchFiles(e.target.files);
      multiInput.value = '';
    });

    renderBtn.addEventListener('click', async () => {
      if (savedCount === 0) {
        progLabel.textContent = 'Atenção: selecione ao menos 1 áudio ou vídeo antes de renderizar!';
        return;
      }
      renderBtn.disabled = true;
      await fetch('/api/render', { method: 'POST' });
      await refreshStatus();
    });

    refreshStatus();
    setInterval(refreshStatus, 2000);
  </script>
</body>
</html>`;

const hubServer = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${HUB_PORT}`);
  if (url.pathname !== '/api/status') {
    console.log(`[STUDIO-HUB] ${req.method} ${url.pathname}`);
  }

  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(HTML_UI);
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(listUploadedSlots()));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/upload-json') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const slot = String(body.slot || '');
        const index = Number(body.index || 0);
        const buf = Buffer.from(String(body.b64 || ''), 'base64');
        if (!writeSlotChunk(slot, index, buf)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Slot inválido' }));
          return;
        }
        if (index === 0) {
          console.log(`[STUDIO-HUB] Receiving JSON upload for slot=${slot}`);
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, bytes: buf.length }));
      } catch (e) {
        console.error('[STUDIO-HUB] JSON upload parse error:', e);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'JSON inválido' }));
      }
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/upload-get') {
    const slot = url.searchParams.get('slot') || '';
    const index = Number(url.searchParams.get('index') || '0');
    const b64 = url.searchParams.get('b64') || '';
    const buf = Buffer.from(b64, 'base64');
    if (!writeSlotChunk(slot, index, buf)) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Slot inválido' }));
      return;
    }
    if (index === 0) {
      console.log(`[STUDIO-HUB] Receiving GET fallback upload for slot=${slot}`);
    }
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ ok: true, bytes: buf.length }));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/render') {
    const started = startRenderJob();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ started, renderState }));
    return;
  }

  if ((req.method === 'GET' || req.method === 'HEAD') && url.pathname === '/video') {
    if (!fs.existsSync(OUTPUT_VIDEO)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end();
      return;
    }
    const stat = fs.statSync(OUTPUT_VIDEO);
    const total = stat.size;
    const range = req.headers.range;
    const isDownload = url.searchParams.get('download') === '1';
    const disposition = isDownload
      ? 'attachment; filename="argus-manifesto-1080x1920.mp4"'
      : 'inline';

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10) || 0;
      const requestedEnd = parts[1] ? parseInt(parts[1], 10) : start + MAX_VIDEO_RANGE_CHUNK - 1;
      const end = Math.min(requestedEnd, total - 1);
      const chunkSize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': 'video/mp4',
        'Content-Disposition': disposition,
      });
      if (req.method === 'HEAD') {
        res.end();
      } else {
        fs.createReadStream(OUTPUT_VIDEO, { start, end }).pipe(res);
      }
    } else {
      res.writeHead(200, {
        'Content-Length': total,
        'Content-Type': 'video/mp4',
        'Accept-Ranges': 'bytes',
        'Content-Disposition': disposition,
      });
      if (req.method === 'HEAD') {
        res.end();
      } else {
        fs.createReadStream(OUTPUT_VIDEO).pipe(res);
      }
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

hubServer.listen(HUB_PORT, '0.0.0.0', () => {
  console.log(`Argus Media Studio Hub v2 ready on http://localhost:${HUB_PORT}`);
});

const remotionProc = spawn(
  'npx',
  ['remotion', 'studio', '--port', String(INTERNAL_STUDIO_PORT), '--no-open', '--browser-executable=/usr/bin/google-chrome'],
  { cwd: REMOTION_ROOT, stdio: 'inherit' }
);

process.on('SIGTERM', () => {
  remotionProc.kill('SIGTERM');
  process.exit(0);
});

const gzipProxy = http.createServer((req, res) => {
  const proxyReq = http.request(
    {
      hostname: '127.0.0.1',
      port: INTERNAL_STUDIO_PORT,
      path: req.url,
      method: req.method,
      headers: { ...req.headers, 'accept-encoding': 'identity' },
    },
    (proxyRes) => {
      const ct = String(proxyRes.headers['content-type'] || '');
      const shouldGzip =
        ct.includes('javascript') || ct.includes('json') || ct.includes('text/html') || ct.includes('css');

      const headers = { ...proxyRes.headers };
      if (shouldGzip) {
        delete headers['content-length'];
        headers['content-encoding'] = 'gzip';
        res.writeHead(proxyRes.statusCode || 200, headers);
        proxyRes.pipe(zlib.createGzip({ level: 6 })).pipe(res);
      } else {
        res.writeHead(proxyRes.statusCode || 200, headers);
        proxyRes.pipe(res);
      }
    }
  );
  proxyReq.on('error', () => {
    res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Inicializando Remotion Studio...');
  });
  req.pipe(proxyReq);
});

gzipProxy.on('upgrade', (req, clientSocket, head) => {
  const serverSocket = net.connect(INTERNAL_STUDIO_PORT, '127.0.0.1', () => {
    const reqLines = [`${req.method} ${req.url} HTTP/${req.httpVersion}`];
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      reqLines.push(`${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}`);
    }
    reqLines.push('', '');
    serverSocket.write(reqLines.join('\r\n'));
    if (head && head.length) serverSocket.write(head);
    serverSocket.pipe(clientSocket);
    clientSocket.pipe(serverSocket);
  });
  serverSocket.on('error', () => clientSocket.destroy());
});

gzipProxy.listen(GZIP_STUDIO_PORT, '0.0.0.0', () => {
  console.log(`Gzipped Remotion Timeline Studio ready on http://localhost:${GZIP_STUDIO_PORT}`);
});
