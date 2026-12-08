# Argus Sistema de Preparação — Vídeo v2 (1080×1920 • 30fps • 30s)

Composição 100% fiel às telas, componentes e dados reais do sistema Argus em Next.js/React:
- [`src/styles/tokens.css`](../src/styles/tokens.css) (paleta Obsidian Dark Mode e escala `Plus Jakarta Sans`)
- [`src/components/BrandLogo.tsx`](../src/components/BrandLogo.tsx) (desenho vetorial progressivo rápido em `1.75s`)
- [`src/lib/mockData.ts`](../src/lib/mockData.ts) (`INITIAL_EXAMS` — Edital INSS 2026 verticalizado)
- [`src/lib/questions/cebraspeQuestions.ts`](../src/lib/questions/cebraspeQuestions.ts) & [`src/lib/textMarkup.ts`](../src/lib/textMarkup.ts) (questão real PF 2024 + Grifar/Riscar exato sem falsos positivos)
- [`src/lib/psychometricsData.ts`](../src/lib/psychometricsData.ts) & [`src/lib/guardianAnimals.ts`](../src/lib/guardianAnimals.ts) (Psicometria TRI real + Coruja Atena)

## Timeline v2 (30 segundos / 900 frames @ 30fps)

1. `0.0s – 2.8s`: **Logo Reveal Rápido** — traçado vetorial progressivo (`1.75s`) + selo *Powered by Google AI Engine • Gemini 4 Hydrogen*.
2. `2.8s – 8.6s`: **Meu Edital Organizado** — PDF verticalizado real (`INSS 2026`, `58.3%`, Pontos Cegos, artigos de lei e CTA `Gerar Ciclo 80/20`).
3. `8.6s – 15.8s`: **Simulador Real** — questão real PF 2024 Cebraspe com **Grifar** (`absoluta (juris et de jure)`), **Riscar** (`CERTO`), `CERTEZA ALTA`, desmonte da pegadinha e fundamento legal (`Art. 37, caput, CF/88`).
4. `15.8s – 21.4s`: **Modo Revanche + Flashcards SM-2 (0-Clique)** — captura automática de erro/chute + giro 3D do flashcard revelando o verso da lei seca.
5. `21.4s – 25.8s`: **Psicometria TRI + Guardião Cognitivo** — alternância `Cebraspe` → `FGV` (`94.8%`), 4 arquétipos de distratores com antídoto real e **Coruja Atena**.
6. `25.8s – 30.0s`: **Encerramento Oficial** — `ARGUS • Sistema de Preparação para Concursos e OAB` + card oficial do Instagram **`@argus_education`**.

## Roteiro & Comandos

Veja o roteiro ElevenLabs pronto em [`ROTEIRO_V2_30S_ELEVENLABS.md`](./ROTEIRO_V2_30S_ELEVENLABS.md).

```bash
cd remotion
node scripts/build-v2-bgm.mjs   # Recriar trilha ambient (-24 dB) + SFX de UI
npm run render                  # Renderizar MP4 1080x1920 @ 30fps (30s)
```
