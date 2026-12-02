# Argus Brand Manifesto — Remotion (1080×1920 • 30fps • 48s)

Composição vetorial e editorial criada em React/Remotion que consome diretamente:
- [`src/styles/tokens.css`](../src/styles/tokens.css) (tokens Light/Dark, HEX reais, pesos e tracking de `Plus Jakarta Sans`)
- [`src/components/BrandLogo.tsx`](../src/components/BrandLogo.tsx) (paths vetoriais do squircle `#080C14`, ápice alado `#FFFFFF` e núcleo diamante `#38BDF8`)
- [`docs/BRAND_AND_VOICE_MANIFESTO.md`](../docs/BRAND_AND_VOICE_MANIFESTO.md) (tom e posicionamento central da marca)

## Timeline (48 segundos / 1.440 frames @ 30fps)

1. `0s – 8s`: **Logo Reveal** — desenho progressivo em contorno vetorial seguido de preenchimento e halo ciano.
2. `8s – 13s`: **Paleta de Cores** — 4 faixas horizontais com HEX reais (`#090D16` *a vigília*, `#4338CA` *o edital*, `#818CF8` *a precisão*, `#047857` *a aprovação*).
3. `13s – 18s`: **Tipografia** — destaque `"Aa"` nos pesos `400/500/700/800` seguido de `"estudar sem ruído / o edital decide o foco"`.
4. `18s – 25s`: **Ícones e Pattern** — alternância de 6 ícones minimalistas (*edital, alvo, cérebro, livro, escudo, coruja*), expansão para grid `3×4` e pattern em onda diagonal.
5. `25s – 36s`: **Placeholder de Mockups** — 3 slots de `3.6s` com moldura limpa e legenda discreta no topo para clipes Kling (`public/assets/argus_editorial_desk_9x16.jpg` como base no Slot 1) e capturas da UI real.
6. `36s – 42s`: **Grid Instagram 3×3** — zoom-out revelando o perfil `@argus` e 9 cards harmônicos da identidade visual.
7. `42s – 48s`: **Encerramento** — zoom-in de volta ao logo centralizado com a assinatura `"Argus — A aprovação se reconhece pela clareza"`.

## Comandos

```bash
cd remotion
npm run studio        # Abrir preview interativo no navegador
npm run render        # Renderizar MP4 1080x1920 @ 30fps (48s)
npm run render:60     # Renderizar variante 60fps
```

### Inserir os 3 clipes na Cena 5
Salve os arquivos em `remotion/public/clips/` (`slot-1.mp4`, `slot-2.mp4`, `slot-3.mp4`) e renderize passando `--props`:

```bash
npx remotion render ArgusManifesto out/argus-manifesto-final.mp4 --props='{"clips":{"slot1":"/clips/slot-1.mp4","slot2":"/clips/slot-2.mp4","slot3":"/clips/slot-3.mp4"}}'
```
