# PRD — Aba "Início" (`activeTab = 'landing'`)

> Escopo: `src/components/LandingPage.tsx`, `src/components/landing/*`, `src/components/home/*`, `src/lib/homeDashboard.ts`.
> Blueprint: `03-FLUXO-DO-APP` §4.1 (linha `landing`), `04-BRIEFING-DE-DESIGN` (tokens + 7 Leis de UX).

## 1. Problema

1. O aluno logado cai na mesma landing de marketing do visitante: não vê o que fazer hoje.
2. O Hero do visitante exibe 3 CTAs de peso visual semelhante (gradiente índigo, outline e botão âmbar com ring) — viola Von Restorff/Hick.
3. Todas as 7 seções + bento de 6 módulos ficam no bundle inicial de `ArgusApp` (import estático).

## 2. Solução

| Público | Render |
| :--- | :--- |
| Visitante (`isAuthenticated = false`) | Hero (SSR) → Módulos → Lead Magnet → Metodologia → Features → Psicometria → Planos → Footer (seções abaixo da dobra via `next/dynamic` + `content-visibility`). |
| Aluno logado (`isAuthenticated = true`, após hidratação) | `HomeTodayPanel` ("Hoje") → Módulos → Planos (somente `plan = aspirante`) → Footer. |

## 3. Critérios de Aceite

### 3.1 Motor puro `buildHomeSnapshot` (`src/lib/homeDashboard.ts`)
- **AC-1** Saudação: `Bom dia` (05–11h), `Boa tarde` (12–17h), `Boa noite` (18–04h).
- **AC-2** Nome exibido: `warName` → `profile.name` (se não-placeholder) → primeiro nome do `authName` → `Concurseiro`.
- **AC-3** `dueFlashcards` = cartões com `nextReviewDate <= hoje` (YYYY-MM-DD local). `pendingMistakes` = erros com `isOvercome = false`.
- **AC-4** Próxima ação única (prioridade): anamnese pendente → `onboarding`; 0 questões → `simulator` (bateria diagnóstica); flashcards vencidos → `flashcards`; erros pendentes → `mistakes`; senão → `simulator` (nova bateria). Cada ação traz estimativa determinística em minutos.
- **AC-5** Checklist de ativação (Zeigarnik) com 5 itens, o 1º ("Conta criada") sempre concluído. `activationPercent = round(done/5*100)`; microcopy de reta final quando `>= 75%`.
- **AC-6** Ações rápidas: no máximo 3 (Hick), nunca repetem a próxima ação.
- **AC-7** Métricas: exatamente 4 (Miller): acurácia, questões, sequência, horas estudadas — todas zeradas para conta nova (sem mock).
- **AC-8** Contagem regressiva só aparece quando `daysRemaining > 0`.

### 3.2 UI
- **AC-9** `HomeTodayPanel` tem exatamente 1 botão primário (próxima ação), altura `>= 48px`.
- **AC-10** Visitante continua vendo o Hero renderizado no servidor (sem flash de painel); painel só após hidratação do `useAuthStore`.
- **AC-11** Hero: o "Desafio das 3 Pegadinhas" passa a variante terciária (sem gradiente/ring); 1 único CTA sólido.
- **AC-12** Light/Dark via classes `dark:` + tokens; mobile 360px sem overflow horizontal.

### 3.3 Performance
- **AC-13** As 7 seções abaixo da dobra são carregadas via `next/dynamic` (chunks separados); `HomeTodayPanel` (~3KB) é importado diretamente para renderização instantânea pós-hidratação sem roundtrip de chunk assíncrono.
- **AC-14** Seções abaixo da dobra usam `content-visibility: auto` com `contain-intrinsic-size`.

## 4. Fora de Escopo
- Persistência diária de minutos estudados (não existe telemetria diária hoje).
- Mudanças em schema Supabase/RLS ou rotas `/api/*`.
