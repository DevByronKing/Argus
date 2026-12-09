# Pipeline de Criação de Mídias do Argus (18 Ferramentas)

Fluxo oficial para produção audiovisual da marca **Argus** (`@argus_edu`):

```
01. Recrie ──▶ 02. Estilize ──▶ 03. Anime ──▶ 04. Sonorize ──▶ 05. Publique
```

---

## Estágio 1 — Recrie (Engenharia Reversa de Movimento)
| # | Ferramenta | Fonte Oficial | Uso no Argus |
|---|---|---|---|
| **01** | **Reanimate** | `https://github.com/NiazMorshed2007/reanimate` | Extrair quadro a quadro timings, easings e keyframes de animações de referência (cards, transições do Simulador, loops de UI) com prova numérica de diff. |

## Estágio 2 — Estilize (Direção Visual, 3D e Ilustração)
| # | Ferramenta | Fonte Oficial | Uso no Argus |
|---|---|---|---|
| **04** | **Motionmaxxing** | `https://github.com/Tejashmakwana/motionmaxxing` | Refinar composições de IA para tipografia `Plus Jakarta Sans`, contraste Obsidian (`src/styles/tokens.css`) e hierarquia profissional. |
| **06** | **MG Styles 15** | `https://github.com/Vincentwei1021/mg-styles-15` | Biblioteca de 15 estilos de motion graphics via prompt e render determinístico `window.renderAt(t)`. |
| **07** | **Huashu Art Motion** | `https://github.com/alchaincyf/huashu-art-motion` | 35 estilos artísticos e 9 modos narrativos codificados para aberturas de carreira (Policial, Fiscal, Tribunais, OAB). |
| **08** | **Blender Skills** | `https://github.com/EL4CTEO/blender-skills` | 28 skills Blender 5.2+/5.3 para render 3D dos 7 Guardiões, shaders PBR, iluminação e Video Sequencer. |
| **11** | **Anidoodle** | `https://github.com/alexgreensh/anidoodle` | Desenhos e loops determinísticos em 32 estilos para explicar artigos de lei e mapas mentais. |

## Estágio 3 — Anime (Coreografia, Fórmulas, 3D/VFX e Calibração)
| # | Ferramenta | Fonte Oficial | Uso no Argus |
|---|---|---|---|
| **02** | **Remotion Skills** | `https://github.com/remotion-dev/skills` | Boas práticas Remotion para [`ArgusManifestoComposition.tsx`](./src/ArgusManifestoComposition.tsx) (`1080×1920`, 30/60fps). |
| **03** | **Motion Design Skill** | `https://github.com/LottieFiles/motion-design-skill` | Tabelas de duração por tipo de elemento (tooltip 80–120ms, troca de tela 400–600ms) e curvas de easing. |
| **05** | **Cinetic** | `https://github.com/Leonxlnx/cinetic` | Storyboard mudo e direção cinematográfica de launch films via código. |
| **10** | **Manim** | `https://github.com/ManimCommunity/manim` | Animação matemática de fórmulas: TRI (parâmetros a, b, c), nota líquida Cebraspe (`A - E`), curva de esquecimento SM-2 e Créditos de Precisão (`CP`). |
| **12** | **React Postprocessing** | `https://github.com/pmndrs/react-postprocessing` | Efeitos cinematográficos (Bloom, Vignette, Depth of Field, Chromatic Aberration) em cenas React Three Fiber. |
| **13** | **Three.quarks** | `https://github.com/Alchemist0823/three.quarks` | Emissores de partículas VFX para promoção de patente (`Recruta → Estrategista → Mestre`) e Moldura Obsidian. |
| **18** | **Tweakpane** | `https://github.com/cocopon/tweakpane` | Painel em tempo real para ajustar molas, partículas, câmeras e pós-processamento antes do render final. |

## Estágio 4 — Sonorize (Trilha, Batidas e Legendas em Milissegundos)
| # | Ferramenta | Fonte Oficial | Uso no Argus |
|---|---|---|---|
| **14** | **Librosa** | `https://github.com/librosa/librosa` | Detectar BPM, beats e onsets da BGM para sincronizar cortes das cenas Remotion. |
| **15** | **WhisperX** | `https://github.com/m-bain/whisperX` | Gerar alinhamento forçado palavra por palavra (ms) para legendas dinâmicas sobre a voz ElevenLabs. |
| **16** | **Openverse** | `https://api.openverse.org/v1/` | Buscar músicas e SFX livres (CC0 / CC-BY) via API oficial com `media-pipeline.mjs openverse`. |

## Estágio 5 — Publique (Composição Nativa e Exportação Final)
| # | Ferramenta | Fonte Oficial | Uso no Argus |
|---|---|---|---|
| **09** | **FFmpeg** | `https://github.com/FFmpeg/FFmpeg` | Mux de áudio/vídeo, normalização `-14 LUFS` (`loudnorm=I=-14:TP=-1.5:LRA=11`) e export H.264/MP4. |
| **17** | **EffectCraft** | `https://github.com/storytold/effectcraft` | Compositor nativo em Rust controlado via CLI, JSON ou servidor MCP para efeitos de pós-produção local. |

---

## Comandos Rápidos

```bash
cd remotion
npm run pipeline:doctor                 # Verifica FFmpeg, Python, Rust/Cargo, Blender, Remotion e Skills
npm run pipeline:catalog                # Lista as 18 ferramentas agrupadas nos 5 estágios
npm run pipeline:openverse -- "synth"   # Busca áudios CC0/CC-BY na API Openverse
npm run pipeline:skills                 # Exibe comandos para instalar as skills externas de agentes
```
