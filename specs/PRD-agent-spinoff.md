# PRD — App Spin-off do Agente de IA (`Argus Tutor`) & Núcleo Compartilhado

> **Status:** Em implementação (Fase 0 + Fase 1a/1b/1c — Web + Mobile Cross-Platform)
> **Blueprint relacionado:** [`01-PRD`](../docs/blueprint/01-PRD-requisitos-produto.md) · [`02-TRD (ADR-008)`](../docs/blueprint/02-TRD-requisitos-tecnicos-adr.md) · [`03-FLUXO`](../docs/blueprint/03-FLUXO-DO-APP-wireframes.md) · [`05-ESQUEMA-BACKEND`](../docs/blueprint/05-ESQUEMA-BACKEND-rls.md) · [`ARGUS_MOBILE_REFERENCE`](../docs/ARGUS_MOBILE_REFERENCE.md)

---

## 1. Posicionamento & Anti-Canibalização

| Dimensão | **Argus (App Principal Web + Mobile)** | **Argus Tutor (App Spin-off Web + Mobile)** |
| :--- | :--- | :--- |
| **Contexto de uso** | Estudo profundo (desktop/tablet, 1–4h/dia) e estudo focado no app principal | Micro-sessões móveis (fila, trajeto, pausas de 5 min) |
| **Experiência** | Cockpit multi-módulo (Arena 60/40, Edital, Discursiva, Heatmap) | Chat-first full-screen (`/tutor` e `argus_agent_mobile`) + ações inline + voz/foto (planos altos) |
| **Papel no ecossistema** | Retenção pesada e maior ticket (`pro` / `elite` / `black`) | Cunha de aquisição de baixo atrito + extensão diária |

Nenhuma funcionalidade estrutural do Cockpit (bateria longa, peça jurídica OAB de 30 linhas, heatmap 365d) é replicada como tela cheia no spin-off; as ações do agente gravam no mesmo banco e puxam o aluno de volta ao Argus principal.

---

## 2. Matriz Assimétrica de Direitos & Quotas (`AGENT_PLAN_ENTITLEMENTS`)

| Plano (`SubscriptionPlan`) | Turnos IA / dia | Flashcards via Chat / dia | Tools Liberadas | Voz / Foto |
| :--- | :---: | :---: | :--- | :---: |
| `aspirante` (Gratuito) | **8** | **3** | `get_today_briefing`, `lookup_law_and_traps`, `start_trap_drill`, `save_flashcard_sm2` | Não |
| `lancamento` (Passe Edital Único) | **40** | **15** | Todas as 5 tools | Não |
| `pro` | **120** | **50** | Todas as 5 tools | Não |
| `elite` | **300** | Ilimitado (`-1`) | Todas as 5 tools | Sim |
| `black` (Vitalício) | Ilimitado fair-use (`-1`) | Ilimitado (`-1`) | Todas as 5 tools | Sim (prioridade) |

> **Regra de assinatura cruzada:** Todo assinante pago do Argus recebe automaticamente acesso ao App do Agente com a mesma conta e os limites acima. No iOS/Android nativo (`DevByronKing/Argus-Mobile`), compras digitais seguem Apple App Store Guideline 3.1.1 / Google Play Billing. Um plano avulso `tutor_solo` (sem Cockpit) permanece reservado para a Fase 2.

---

## 3. Critérios de Aceite (SDD)

- **AC-1 (Autenticação autoritativa):** `POST /api/agent/chat`, `/api/agent/conversations` e `GET /api/agent/conversations/[id]/messages` resolvem `userId` e `plan` exclusivamente via `resolveServerUserSession` (Bearer JWT Supabase ou cookie seguro). Campos `body.userPlan` e `body.userId` são sempre ignorados.
- **AC-2 (CORS estrito multi-app Web + Mobile):** Apenas origens da allowlist (`https://argus.app.br`, `https://tutor.argus.app.br`, `https://argus.ia`, `https://argus-edu.vercel.app`, `capacitor://localhost`, `ionic://localhost`, `http://localhost`, env vars explícitas e `localhost:3000/3001/8081/19006` fora de produção) recebem `Access-Control-Allow-Origin`. Nunca usar `*`.
- **AC-3 (Quota no servidor):** Exceder `dailyTurnsLimit` retorna HTTP `429` com `code: 'AGENT_QUOTA_EXCEEDED'` e detalhes de upgrade. Planos com `-1` são ilimitados (fair-use).
- **AC-4 (Persistência sincronizada & RLS):** `public.agent_conversations` (com `app_origin` em `argus_main | argus_mobile | argus_agent | argus_agent_mobile`) e `public.agent_messages` têm `ENABLE ROW LEVEL SECURITY` ativo, policies `auth.uid() = user_id` apenas para `SELECT`/`INSERT`/`UPDATE` e nenhuma policy `DELETE` para clientes.
- **AC-5 (Soft Delete obrigatório):** `DELETE /api/agent/conversations` executa exclusivamente `UPDATE ... SET is_deleted = true, deleted_at = now()` escopado por `user_id` (nunca `DELETE` físico).
- **AC-6 (Núcleo portável sem Next.js nem DOM):** `src/modules/agent-core/` (incluindo o hook `useAgentChat`) não importa `next/server`, `next/headers`, nem usa `window`/`document`, pronto para reuso direto no `DevByronKing/Argus-Mobile` (Expo React Native) e promoção para `packages/agent-core` no monorepo (Fase 2).
- **AC-7 (5 Tools oficiais):** `get_today_briefing`, `lookup_law_and_traps`, `start_trap_drill`, `save_flashcard_sm2` e `diagnose_error_cached` com fallback determinístico offline quando sem Supabase/Gemini.
- **AC-8 (SM-2 válido):** `save_flashcard_sm2` inicializa `intervalDays: 1`, `repetitions: 0`, `easeFactor: 2.5` e `nextReviewDate` = amanhã em data local ISO (`YYYY-MM-DD`).
- **AC-9 (Retrocompatibilidade):** `src/app/api/copilot/route.ts` permanece inalterado e funcional durante toda a migração do Web e do `Argus-Mobile`.
- **AC-10 (Observabilidade & WAF):** `/api/agent/*` é classificado sob perfil de rate limit `ai` no `src/middleware.ts` e monitorado via `measureLatency('/api/agent/chat', ...)` (`SLA_LATENCY_BREACH` se `> 1.000 ms`).
- **AC-11 (Sincronização cross-device):** `GET /api/agent/conversations/[id]/messages` retorna o histórico ordenado (`created_at ASC`) de uma thread ativa pertencente ao usuário autenticado, permitindo continuar no mobile uma conversa iniciada na web (`/tutor` ou drawer) e vice-versa.
- **AC-12 (UI reutilizável & MVP `/tutor`):** `src/modules/agent-ui/AgentChatView.tsx` atende `variant: 'drawer' | 'fullscreen'` (sem `next/server`/`next/headers`), é consumido tanto pelo `AICopilotDrawer` quanto pela rota standalone `/tutor` (`ArgusTutorApp`).

---

## 4. Fora de Escopo (desta fase)

- Criação física do projeto `apps/argus-agent` e mudança do `Root Directory` na Vercel (Fase 2/3).
- Alterações no repositório externo `DevByronKing/Argus-Mobile` (`app/(tabs)/copilot.tsx` e `src/services/api.ts`) — pendente acoplamento do repo.
- Plano `tutor_solo` e novo SKU de checkout (Fase 2 comercial).
- Streaming de áudio bidirecional e OCR de câmera nativa (Fase 4).
