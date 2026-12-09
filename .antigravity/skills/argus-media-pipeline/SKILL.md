---
name: argus-media-pipeline
description: Orquestração completa de produção de mídias, Reels, animações 3D/VFX e legendas do Argus em 5 estágios (Recrie → Estilize → Anime → Sonorize → Publique) integrando as 18 ferramentas oficiais ao pipeline remotion/.
---

# Argus Media Pipeline (18 Ferramentas • 5 Estágios)

Pipeline padrão para criação de Reels (`@argus_edu`), vídeos manifestos, explicadores de fórmulas (TRI, nota líquida Cebraspe, SM-2 e Créditos de Precisão CP) e composições 3D/VFX do **Argus**:

`Recrie → Estilize → Anime → Sonorize → Publique`

## Matriz das 18 Ferramentas Oficiais

| # | Ferramenta | Estágio | Repositório / API | Aplicação no Argus |
|---|---|---|---|---|
| 01 | **Reanimate** | Recrie | `https://github.com/NiazMorshed2007/reanimate` | Engenharia reversa quadro a quadro de animações de referência com prova numérica de diff |
| 02 | **Remotion Skills** | Anime | `https://github.com/remotion-dev/skills` | Padrões oficiais Remotion para `remotion/src/` (`1080×1920`, 30/60fps) |
| 03 | **Motion Design Skill** | Anime | `https://github.com/LottieFiles/motion-design-skill` | Tabelas de duração (ms), curvas de easing e coreografia Disney aplicada a UI |
| 04 | **Motionmaxxing** | Estilize | `https://github.com/Tejashmakwana/motionmaxxing` | Acabamento visual e tipográfico em animações geradas por código/IA |
| 05 | **Cinetic** | Anime | `https://github.com/Leonxlnx/cinetic` | Storyboard mudo e direção cinematográfica orientada a código |
| 06 | **MG Styles 15** | Estilize | `https://github.com/Vincentwei1021/mg-styles-15` | 15 estilos de motion graphics via prompt e função determinística `window.renderAt(t)` |
| 07 | **Huashu Art Motion** | Estilize | `https://github.com/alchaincyf/huashu-art-motion` | 35 estilos artísticos e 9 modos narrativos para ilustrações e Guardiões |
| 08 | **Blender Skills** | Estilize | `https://github.com/EL4CTEO/blender-skills` | 28 skills Blender 5.2+/5.3 para palcos 3D, materiais PBR, rigging e VSE |
| 09 | **FFmpeg** | Publique | `https://github.com/FFmpeg/FFmpeg` | Render H.264/H.265, normalização `-14 LUFS` (`loudnorm`) e corte multi-formato |
| 10 | **Manim** | Anime | `https://github.com/ManimCommunity/manim` | Fórmulas e gráficos animados (TRI, Cebraspe 1 errada anula 1 certa, curva SM-2 e CP) |
| 11 | **Anidoodle** | Estilize | `https://github.com/alexgreensh/anidoodle` | Ilustrações desenhadas por código e loops determinísticos em 32 estilos |
| 12 | **React Postprocessing** | Anime | `https://github.com/pmndrs/react-postprocessing` | Bloom, vinheta, profundidade de campo (DOF) e aberração cromática em R3F |
| 13 | **Three.quarks** | Anime | `https://github.com/Alchemist0823/three.quarks` | Partículas VFX em Three.js para aura dos Guardiões, evolução de patente e Moldura Obsidian |
| 14 | **Librosa** | Sonorize | `https://github.com/librosa/librosa` | Detecção de BPM, batidas e onsets para alinhar transições Remotion ao ritmo |
| 15 | **WhisperX** | Sonorize | `https://github.com/m-bain/whisperX` | Alinhamento forçado em milissegundos por palavra para legendas da locução ElevenLabs |
| 16 | **Openverse** | Sonorize | `https://api.openverse.org/v1/` | Busca de trilhas e SFX gratuitos (CC0 / CC-BY) via API REST oficial |
| 17 | **EffectCraft** | Publique | `https://github.com/storytold/effectcraft` | Composição nativa em Rust de efeitos visuais e keyframes via CLI/JSON/MCP |
| 18 | **Tweakpane** | Anime | `https://github.com/cocopon/tweakpane` | Painel em tempo real para ajustar molas (springs), shaders, partículas e tempos |

## Regras de Produção no Argus

1. **Fonte única da verdade visual:** respeite `src/styles/tokens.css`, fonte `Plus Jakarta Sans` e resolução vertical padrão `1080×1920` (30fps ou 60fps).
2. **Qualidade de áudio para redes:** normalize a mix final (`locução + BGM + SFX`) em `-14 LUFS` com `TP=-1.5` via FFmpeg.
3. **Orquestração local:** consulte [`remotion/MEDIA_PIPELINE.md`](../../../remotion/MEDIA_PIPELINE.md) e rode o CLI:
   - `node remotion/scripts/media-pipeline.mjs doctor` — verifica `ffmpeg`, `python3`, `cargo`, `node` e skills instaladas.
   - `node remotion/scripts/media-pipeline.mjs catalog` — lista todas as 18 ferramentas por estágio.
   - `node remotion/scripts/media-pipeline.mjs openverse "ambient"` — busca áudios comerciais CC0/CC-BY na API Openverse.
   - `node remotion/scripts/media-pipeline.mjs bootstrap-skills` — exibe comandos para instalar as skills externas no workspace.
