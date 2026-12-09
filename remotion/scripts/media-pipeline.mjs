#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REMOTION_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(REMOTION_ROOT, '..');

export const PIPELINE_STAGES = [
  { id: 'recrie', order: 1, label: 'Recrie' },
  { id: 'estilize', order: 2, label: 'Estilize' },
  { id: 'anime', order: 3, label: 'Anime' },
  { id: 'sonorize', order: 4, label: 'Sonorize' },
  { id: 'publique', order: 5, label: 'Publique' },
];

export const MEDIA_TOOLS_CATALOG = [
  {
    id: '01',
    name: 'Reanimate',
    stage: 'recrie',
    url: 'https://github.com/NiazMorshed2007/reanimate',
    kind: 'agent-skill',
    installCmd: 'npx skills add NiazMorshed2007/reanimate',
    argusRole: 'Recria animações de UI/vídeos quadro a quadro com diff numérico',
  },
  {
    id: '02',
    name: 'Remotion Skills',
    stage: 'anime',
    url: 'https://github.com/remotion-dev/skills',
    kind: 'agent-skill',
    installCmd: 'npx skills add remotion-dev/skills',
    argusRole: 'Diretrizes oficiais Remotion para composições em remotion/src/',
  },
  {
    id: '03',
    name: 'Motion Design Skill',
    stage: 'anime',
    url: 'https://github.com/LottieFiles/motion-design-skill',
    kind: 'agent-skill',
    installCmd: 'npx skills add LottieFiles/motion-design-skill',
    argusRole: 'Tabelas de duração (ms), easings e coreografia de UI',
  },
  {
    id: '04',
    name: 'Motionmaxxing',
    stage: 'estilize',
    url: 'https://github.com/Tejashmakwana/motionmaxxing',
    kind: 'agent-skill',
    installCmd: 'npx skills add Tejashmakwana/motionmaxxing',
    argusRole: 'Acabamento visual profissional em animações geradas por IA',
  },
  {
    id: '05',
    name: 'Cinetic',
    stage: 'anime',
    url: 'https://github.com/Leonxlnx/cinetic',
    kind: 'agent-skill',
    installCmd: 'git clone --depth 1 https://github.com/Leonxlnx/cinetic',
    argusRole: 'Storyboards e filmes cinematográficos gerados via código',
  },
  {
    id: '06',
    name: 'MG Styles 15',
    stage: 'estilize',
    url: 'https://github.com/Vincentwei1021/mg-styles-15',
    kind: 'agent-skill',
    installCmd: 'git clone --depth 1 https://github.com/Vincentwei1021/mg-styles-15',
    argusRole: '15 estilos de motion graphics via prompt + window.renderAt(t)',
  },
  {
    id: '07',
    name: 'Huashu Art Motion',
    stage: 'estilize',
    url: 'https://github.com/alchaincyf/huashu-art-motion',
    kind: 'agent-skill',
    installCmd: 'git clone --depth 1 https://github.com/alchaincyf/huashu-art-motion',
    argusRole: '35 estilos artísticos e 9 modos narrativos para visuais do Argus',
  },
  {
    id: '08',
    name: 'Blender Skills',
    stage: 'estilize',
    url: 'https://github.com/EL4CTEO/blender-skills',
    kind: 'agent-skill',
    installCmd: 'npx @el4cteo/blender-skills',
    argusRole: '28 workflows Blender 5.2+/5.3 para palcos 3D dos Guardiões e VSE',
  },
  {
    id: '09',
    name: 'FFmpeg',
    stage: 'publique',
    url: 'https://github.com/FFmpeg/FFmpeg',
    kind: 'cli',
    installCmd: 'sudo apt-get install -y ffmpeg',
    argusRole: 'Render H.264/MP4, mux BGM+voz e normalização -14 LUFS',
  },
  {
    id: '10',
    name: 'Manim',
    stage: 'anime',
    url: 'https://github.com/ManimCommunity/manim',
    kind: 'python',
    installCmd: 'pip install manim',
    argusRole: 'Fórmulas animadas: TRI, nota líquida Cebraspe, SM-2 e CP',
  },
  {
    id: '11',
    name: 'Anidoodle',
    stage: 'estilize',
    url: 'https://github.com/alexgreensh/anidoodle',
    kind: 'agent-skill',
    installCmd: 'git clone --depth 1 https://github.com/alexgreensh/anidoodle',
    argusRole: 'Ilustrações determinísticas e loops em código (32 estilos)',
  },
  {
    id: '12',
    name: 'React Postprocessing',
    stage: 'anime',
    url: 'https://github.com/pmndrs/react-postprocessing',
    kind: 'npm',
    installCmd: 'npm install @react-three/postprocessing postprocessing',
    argusRole: 'Bloom, vinheta, DOF e efeitos cinematográficos em React Three Fiber',
  },
  {
    id: '13',
    name: 'Three.quarks',
    stage: 'anime',
    url: 'https://github.com/Alchemist0823/three.quarks',
    kind: 'npm',
    installCmd: 'npm install three.quarks',
    argusRole: 'Partículas VFX 3D para evolução de patente e Moldura Obsidian',
  },
  {
    id: '14',
    name: 'Librosa',
    stage: 'sonorize',
    url: 'https://github.com/librosa/librosa',
    kind: 'python',
    installCmd: 'pip install librosa',
    argusRole: 'Extração de BPM, beats e onsets para sincronia musical no Remotion',
  },
  {
    id: '15',
    name: 'WhisperX',
    stage: 'sonorize',
    url: 'https://github.com/m-bain/whisperX',
    kind: 'python',
    installCmd: 'pip install whisperx',
    argusRole: 'Legendas com alinhamento em milissegundos para locução ElevenLabs',
  },
  {
    id: '16',
    name: 'Openverse',
    stage: 'sonorize',
    url: 'https://api.openverse.org/v1/',
    kind: 'api',
    installCmd: 'curl -s "https://api.openverse.org/v1/audio/?q=ambient"',
    argusRole: 'Busca automatizada de músicas e SFX CC0 / CC-BY',
  },
  {
    id: '17',
    name: 'EffectCraft',
    stage: 'publique',
    url: 'https://github.com/storytold/effectcraft',
    kind: 'rust',
    installCmd: 'git clone --depth 1 https://github.com/storytold/effectcraft && cargo build --release',
    argusRole: 'Composição de motion graphics e VFX em Rust via CLI/JSON/MCP',
  },
  {
    id: '18',
    name: 'Tweakpane',
    stage: 'anime',
    url: 'https://github.com/cocopon/tweakpane',
    kind: 'npm',
    installCmd: 'npm install tweakpane',
    argusRole: 'Painel em tempo real para calibrar springs, shaders e partículas',
  },
];

function checkBinary(cmd, versionArgs = ['--version']) {
  try {
    const res = spawnSync(cmd, versionArgs, { encoding: 'utf8', timeout: 4000 });
    if (res.error) return { ok: false, detail: 'não encontrado' };
    const firstLine = `${res.stdout || ''}\n${res.stderr || ''}`.trim().split('\n')[0] || 'ok';
    return { ok: res.status === 0, detail: firstLine.slice(0, 72) };
  } catch {
    return { ok: false, detail: 'erro ao verificar' };
  }
}

function checkPythonModule(mod) {
  try {
    const res = spawnSync('python3', ['-c', `import ${mod}; print(getattr(${mod}, '__version__', 'ok'))`], {
      encoding: 'utf8',
      timeout: 4000,
    });
    return {
      ok: res.status === 0,
      detail: res.status === 0 ? (res.stdout || 'ok').trim() : 'não instalado (pip)',
    };
  } catch {
    return { ok: false, detail: 'não verificado' };
  }
}

function printCatalog() {
  console.log('\n🎬 ARGUS MEDIA PIPELINE — 18 FERRAMENTAS (Recrie → Estilize → Anime → Sonorize → Publique)\n');
  for (const stage of PIPELINE_STAGES) {
    const tools = MEDIA_TOOLS_CATALOG.filter((t) => t.stage === stage.id);
    console.log(`=== ${stage.order}. ${stage.label.toUpperCase()} (${tools.length}) ===`);
    for (const t of tools) {
      console.log(`  [${t.id}] ${t.name} — ${t.url}`);
      console.log(`       Uso: ${t.argusRole}`);
    }
    console.log('');
  }
}

function runDoctor() {
  console.log('\n🩺 ARGUS MEDIA PIPELINE DOCTOR\n');
  const checks = [
    ['node', checkBinary('node', ['-v'])],
    ['npx', checkBinary('npx', ['-v'])],
    ['ffmpeg (09)', checkBinary('ffmpeg', ['-version'])],
    ['ffprobe (09)', checkBinary('ffprobe', ['-version'])],
    ['python3', checkBinary('python3', ['--version'])],
    ['cargo / EffectCraft (17)', checkBinary('cargo', ['--version'])],
    ['blender (08)', checkBinary('blender', ['--version'])],
    ['python:manim (10)', checkPythonModule('manim')],
    ['python:librosa (14)', checkPythonModule('librosa')],
    ['python:whisperx (15)', checkPythonModule('whisperx')],
    [
      'skill:argus-media-pipeline',
      {
        ok: fs.existsSync(path.join(REPO_ROOT, '.agents', 'skills', 'argus-media-pipeline', 'SKILL.md')),
        detail: '.agents/skills/argus-media-pipeline/SKILL.md',
      },
    ],
    [
      'remotion:node_modules',
      {
        ok: fs.existsSync(path.join(REMOTION_ROOT, 'node_modules')),
        detail: fs.existsSync(path.join(REMOTION_ROOT, 'node_modules')) ? 'instalado' : 'rode npm install em remotion/',
      },
    ],
  ];

  for (const [label, status] of checks) {
    const icon = status.ok ? '✅' : '⚠️ ';
    console.log(`${icon} ${label.padEnd(28)} ${status.detail}`);
  }
  console.log('\nResumo: 18 ferramentas registradas. Execute `catalog` para listar todas ou `bootstrap-skills` para instalar as skills externas.\n');
}

async function searchOpenverse(query = 'ambient focus') {
  const endpoint = `https://api.openverse.org/v1/audio/?q=${encodeURIComponent(query)}&license_type=commercial&page_size=5`;
  console.log(`\n🎵 Buscando áudio comercial CC0/CC-BY no Openverse: "${query}"\n`);
  try {
    const res = await fetch(endpoint, { headers: { 'User-Agent': 'ArgusMediaPipeline/1.0' } });
    if (!res.ok) {
      console.error(`HTTP ${res.status} ao consultar ${endpoint}`);
      return;
    }
    const data = await res.json();
    const results = Array.isArray(data?.results) ? data.results : [];
    if (results.length === 0) {
      console.log('Nenhum áudio retornado para essa busca.');
      return;
    }
    for (const item of results) {
      console.log(`• ${item.title || 'Sem título'} (${item.license || 'CC'}) — ${Math.round((item.duration || 0) / 1000)}s`);
      console.log(`  Autor: ${item.creator || 'Desconhecido'} | URL: ${item.url}`);
    }
  } catch (err) {
    console.log(`⚠️ Sem acesso externo à API Openverse (${err?.message || 'erro de rede'}). Endpoint: ${endpoint}`);
  }
}

function bootstrapSkills(apply = false) {
  const skillTools = MEDIA_TOOLS_CATALOG.filter((t) => t.kind === 'agent-skill');
  console.log('\n🧩 SKILLS EXTERNAS DO PIPELINE ARGUS\n');
  for (const tool of skillTools) {
    console.log(`[${tool.id}] ${tool.name}: ${tool.installCmd}`);
    if (apply && tool.installCmd.startsWith('npx skills add ')) {
      const pkg = tool.installCmd.replace('npx skills add ', '').trim();
      console.log(`  → Executando: npx -y skills add ${pkg} -y`);
      try {
        execFileSync('npx', ['-y', 'skills', 'add', pkg, '-y'], { cwd: REPO_ROOT, stdio: 'inherit' });
      } catch {
        console.log(`  ⚠️ Falha ao instalar ${pkg}; execute manualmente se necessário.`);
      }
    }
  }
  if (!apply) {
    console.log('\nPasse `--apply` para executar os comandos `npx skills add` automaticamente.\n');
  }
}

const [, , cmd = 'catalog', ...args] = process.argv;
if (cmd === 'catalog') {
  printCatalog();
} else if (cmd === 'doctor') {
  runDoctor();
} else if (cmd === 'openverse') {
  await searchOpenverse(args.join(' ') || 'ambient focus');
} else if (cmd === 'bootstrap-skills') {
  bootstrapSkills(args.includes('--apply'));
} else {
  console.log('Uso: node remotion/scripts/media-pipeline.mjs <catalog|doctor|openverse [query]|bootstrap-skills [--apply]>');
}
