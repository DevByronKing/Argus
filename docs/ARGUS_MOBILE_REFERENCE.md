# 📱 ARGUS MOBILE — Documento de Referência Completo
> **Versão:** 1.0 | **Data:** Novembro 2026  
> Este documento contém **tudo** que você precisa para construir o app mobile Argus do zero como projeto independente, consumindo os mesmos backends e design system do web.

---

## 1. VISÃO DO PRODUTO

### O que é o Argus?
Plataforma SaaS de **EdTech + LegalTech** para preparação de concursos públicos de alto escalão (Magistratura, Delegado, Fiscal, Auditor, OAB). Diferencial: IA Generativa (Google Gemini) como motor central de aprendizagem adaptativa — não apenas um repositório de questões.

### Proposta de valor para o app mobile
- **Estudar em qualquer lugar**, mesmo offline parcial (flashcards em cache local)
- **Notificações inteligentes** de ciclo de estudos e prazo de edital
- **Experiência nativa** (haptics, gestos, biometria) que a web nunca consegue replicar
- **Mobile-first do zero** — estrutura de telas, navegação e UX completamente diferentes do web

### Plano de assinatura e acesso
| Plano | ID | Preço | Acesso |
|---|---|---|---|
| Lançamento / Passe | `lancamento` | R$ 97 (vitalício por concurso) | Todas as features |
| PRO | `pro` | Assinatura mensal | Múltiplos concursos |
| Elite | `elite` | Assinatura | Premium + IA sem limites |
| Black | `black` | Assinatura top | Tudo + suporte prioritário |
| Free | — | Grátis | Landing, Onboarding, Demo |

---

## 2. ARQUITETURA DO BACKEND (API do Web = API do Mobile)

### Base URL de Produção
```
https://argus-edu.vercel.app
```

> [!IMPORTANT]
> O app mobile consome **exatamente os mesmos endpoints** do web. Nenhum backend específico para mobile precisa ser criado. Apenas autentique via Bearer Token e todas as features funcionam.

### Stack do Backend (para referência)
- **Runtime:** Next.js 16 App Router (Vercel Serverless Functions)
- **Banco de dados:** Supabase (PostgreSQL com Row-Level Security)
- **Auth:** Supabase Auth (email/senha + Google OAuth)
- **IA:** Google Gemini API Free Tier (`gemini-4-hydrogen` / `gemini-3.8-flash` / `gemini-3.6-flash` / `gemini-3.5-flash-lite`)
- **Pagamentos:** Asaas (Pix + Cartão de Crédito)
- **Email:** Resend
- **Segurança:** HMAC-SHA256, CSP, Cloudflare WAF

---

## 3. TODOS OS ENDPOINTS DA API

### 3.1 Autenticação

#### `POST /api/auth/register`
Cria conta com email/senha.
```json
// Request Body
{
  "name": "Luiz Henrique",
  "email": "luiz@email.com",
  "password": "MinhaS3nhaSegura!",
  "targetExam": "SEFA2-SP",
  "banca": "FGV"
}

// Response 201
{
  "success": true,
  "user": { "id": "uuid", "email": "luiz@email.com", "name": "Luiz Henrique" },
  "token": "eyJhbGc..."
}
```

#### `POST /api/auth/login`
Login com email/senha.
```json
// Request Body
{ "email": "luiz@email.com", "password": "MinhaS3nhaSegura!" }

// Response 200
{
  "success": true,
  "token": "eyJhbGc...",   // Bearer token — salvar no SecureStorage do device
  "user": {
    "id": "uuid",
    "email": "luiz@email.com",
    "name": "Luiz Henrique",
    "role": "student"
  }
}
```

#### `GET /api/auth/session`
Verifica sessão ativa. Retorna perfil completo com plano.
```
Authorization: Bearer {token}
```
```json
// Response 200
{
  "authenticated": true,
  "isAdmin": false,
  "user": {
    "id": "uuid",
    "email": "luiz@email.com",
    "role": "student",
    "profile": {
      "id": "uuid",
      "email": "luiz@email.com",
      "full_name": "Luiz Henrique",
      "war_name": "Gavião",
      "target_exam": "SEFA2-SP",
      "subscription_tier": "lancamento",
      "subscription_status": "active",
      "avatar_animal": "gaviao"
    }
  }
}
```

#### `POST /api/auth/logout`
Invalida sessão e limpa cookies.

#### `POST /api/auth/forgot-password`
```json
{ "email": "luiz@email.com" }
```

---

### 3.2 Questões e Simulador

#### `GET /api/questions`
Retorna questões filtradas por banca, matéria e dificuldade.
```
GET /api/questions?banca=FGV&subject=direito_administrativo&limit=10&offset=0
Authorization: Bearer {token}
```
```json
// Response 200
{
  "questions": [
    {
      "id": "q_001",
      "banca": "FGV",
      "year": 2024,
      "subject": "Direito Administrativo",
      "topic": "Atos Administrativos",
      "type": "CERTO_ERRADO",   // ou "MULTIPLA_ESCOLHA"
      "stem": "O ato administrativo nulo pode ser convalidado...",
      "options": ["A) ...", "B) ...", "C) ...", "D) ...", "E) ..."],
      "correctAnswer": "A",
      "explanation": "A convalidação é possível para vícios de competência...",
      "difficultyLevel": "HARD",
      "isTrap": true,
      "trapPattern": "CONVALIDACAO_VS_ANULACAO"
    }
  ],
  "total": 247,
  "page": 1
}
```

#### `POST /api/diagnosis`
Gera diagnóstico cognitivo após responder questões. **Requer plano ativo.**
```
Authorization: Bearer {token}
```
```json
// Request Body
{
  "answers": [
    { "questionId": "q_001", "selected": "A", "correct": true, "timeMs": 42000 },
    { "questionId": "q_002", "selected": "B", "correct": false, "timeMs": 15000 }
  ],
  "subject": "Direito Administrativo",
  "banca": "FGV"
}

// Response 200 (streaming opcional ou JSON completo)
{
  "diagnosis": {
    "cognitiveProfile": "Você demonstra domínio sólido em atos vinculados, mas apresenta vulnerabilidade sistêmica em convalidação — um padrão clássico de pegadinha FGV (recorrente em 73% das provas).",
    "strongTopics": ["Atos Vinculados", "Poder de Polícia"],
    "weakTopics": ["Convalidação", "Atos Discricionários"],
    "recommendations": ["Revisar art. 55 Lei 9.784/99", "Resolver 15 questões sobre convalidação"],
    "trapPatterns": ["CONVALIDACAO_VS_ANULACAO"],
    "retentionScore": 68,
    "urgencyLevel": "HIGH"
  }
}
```

---

### 3.3 Tutor IA (Copilot)

#### `POST /api/copilot`
Responde qualquer pergunta jurídica/edital em linguagem natural. **Funciona para todos os planos.**
```
Authorization: Bearer {token}
Content-Type: application/json
```
```json
// Request Body
{
  "message": "Qual o prazo de decadência no art. 54 da Lei 9.784?",
  "context": {
    "targetExam": "SEFA2-SP",
    "banca": "FGV",
    "recentTopics": ["Direito Administrativo", "Atos Administrativos"]
  },
  "conversationHistory": [
    { "role": "user", "content": "mensagem anterior..." },
    { "role": "assistant", "content": "resposta anterior..." }
  ]
}

// Response 200
{
  "response": "O art. 54 da Lei 9.784/1999 estabelece prazo de **5 anos**...",
  "citations": [
    { "label": "Art. 54 Lei 9.784/99", "type": "law" },
    { "label": "STJ — Súmula 473", "type": "jurisprudence" }
  ],
  "relatedTopics": ["Convalidação", "Anulação de Atos"],
  "modelUsed": "gemini-4-hydrogen",
  "tokens": 847
}
```

---

### 3.3b Agente Unificado Cross-Device (`Argus-Mobile` + `Argus Tutor`)

> O endpoint legado `POST /api/copilot` permanece ativo para retrocompatibilidade. Novos fluxos de `DevByronKing/Argus-Mobile` (Expo React Native) devem migrar para `/api/agent/*` usando o hook compartilhado sem DOM `useAgentChat` (`src/modules/agent-core/useAgentChat.ts`).

**Headers obrigatórios:**
```
Authorization: Bearer {supabase_jwt}
Content-Type: application/json
X-Argus-App-Origin: argus_mobile   // ou "argus_agent_mobile" (spin-off mobile)
```

| Endpoint | Métodos | Função |
| :--- | :--- | :--- |
| `/api/agent/chat` | `OPTIONS`, `POST` | Envia turno do aluno com `appOrigin` (`argus_mobile` \| `argus_agent_mobile`), valida quota por plano no servidor (`429 AGENT_QUOTA_EXCEEDED`), executa as 5 tools (`get_today_briefing`, `lookup_law_and_traps`, `start_trap_drill`, `save_flashcard_sm2`, `diagnose_error_cached`) e persiste em `agent_conversations`/`agent_messages`. |
| `/api/agent/conversations` | `OPTIONS`, `GET`, `DELETE` | Lista threads ativas (`is_deleted = false`) do usuário autenticado (Web + Mobile unificados) ou arquiva via Soft Delete (`UPDATE is_deleted = true`). |
| `/api/agent/conversations/[id]/messages` | `OPTIONS`, `GET` | Retorna histórico ordenado (`created_at ASC`) de uma thread pertencente ao usuário, permitindo continuar no mobile conversas iniciadas em `/tutor` ou no drawer web. |

- **CORS nativo/dev liberado na allowlist:** `capacitor://localhost`, `ionic://localhost`, `http://localhost`, e em dev `http://localhost:8081` / `http://localhost:19006`.
- **Assinatura & Lojas (Apple 3.1.1 / Google Play Billing):** Compras digitais no app nativo seguem as regras de faturamento da loja; assinantes ativos no Argus Web já desbloqueiam automaticamente as mesmas quotas diárias do agente no mobile via `profiles.subscription_tier`.

---

### 3.4 Redação & Discursivas

#### `POST /api/discursive`
Avalia redação/peça discursiva com IA. **Requer plano ativo.**
```json
// Request Body
{
  "text": "Texto da redação do aluno...",
  "theme": "Poder de Polícia Administrativa",
  "type": "DISSERTACAO",   // ou "PECA_JURIDICA", "RECURSO"
  "banca": "FGV",
  "targetExam": "SEFA2-SP"
}

// Response 200 (pode demorar 8-20s — mostrar loading animado)
{
  "evaluation": {
    "totalScore": 72,
    "maxScore": 100,
    "criteria": [
      { "name": "Adequação ao Tema", "score": 18, "maxScore": 20, "feedback": "..." },
      { "name": "Argumentação Jurídica", "score": 16, "maxScore": 25, "feedback": "..." },
      { "name": "Técnica Redacional", "score": 14, "maxScore": 20, "feedback": "..." },
      { "name": "Citações e Fundamentação", "score": 12, "maxScore": 20, "feedback": "..." },
      { "name": "Conclusão", "score": 12, "maxScore": 15, "feedback": "..." }
    ],
    "overallFeedback": "Sua redação demonstra...",
    "keyStrengths": ["Domínio vocabular", "Estrutura paragráfica"],
    "keyWeaknesses": ["Ausência de citação de artigos específicos"],
    "modelAnswer": "Gabarito comentado pela régua da banca..."
  }
}
```

---

### 3.5 Edital

#### `GET /api/edital`
Lista editais cadastrados para o usuário.

#### `GET /api/edital/jobs`
Lista concursos abertos com radar de oportunidades.
```json
// Response 200
{
  "jobs": [
    {
      "id": "job_001",
      "title": "SEFA2-SP — Agente Fiscal de Rendas",
      "institution": "Secretaria da Fazenda SP",
      "banca": "FGV",
      "salary": "R$ 22.000",
      "vacancies": 150,
      "examDate": "2026-04-15",
      "daysRemaining": 142,
      "status": "INSCRICOES_ABERTAS",
      "subjects": ["Direito Administrativo", "Direito Tributário", "Português"]
    }
  ]
}
```

---

### 3.6 Checkout e Pagamento

#### `POST /api/checkout`
Inicia checkout de assinatura. Retorna URL de pagamento Asaas (Pix ou Cartão).
```json
// Request Body
{
  "planId": "lancamento",
  "paymentMethod": "pix",   // ou "credit_card"
  "targetExam": "SEFA2-SP",
  "couponCode": "ARGUS10"   // opcional
}

// Response 200
{
  "checkoutUrl": "https://www.asaas.com/c/...",
  "transactionId": "pay_xxx",
  "pixQrCode": "00020126...",   // se pix
  "pixCopiaECola": "00020126...",
  "expiresAt": "2026-11-23T15:45:00Z",
  "amount": 97.00
}
```

---

### 3.7 Suporte

#### `POST /api/support`
Abre ticket de suporte.
```json
{ "subject": "Não consigo acessar meu plano", "message": "Paguei mas ainda aparece free..." }
```

---

## 4. ESTRUTURA DO BANCO DE DADOS (SUPABASE)

### Tabela: `profiles`
```sql
CREATE TABLE profiles (
  id                  UUID PRIMARY KEY REFERENCES auth.users(id),
  email               TEXT NOT NULL,
  full_name           TEXT,
  war_name            TEXT,                    -- Nome de guerra (apelido de combate)
  target_exam         TEXT,                    -- Ex: "SEFA2-SP"
  banca               TEXT,                    -- Ex: "FGV"
  avatar_animal       TEXT,                    -- Ex: "gaviao", "coruja", "lobo_guara"
  subscription_tier   TEXT,                    -- "lancamento" | "pro" | "elite" | "black"
  subscription_status TEXT DEFAULT 'inactive', -- "active" | "inactive" | "cancelled"
  daily_goal_hours    NUMERIC DEFAULT 4,
  focus_areas         TEXT[],                  -- Ex: ["Direito Administrativo", "Português"]
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);
```

### Tabela: `questions` (questões do banco)
```sql
CREATE TABLE questions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  banca           TEXT NOT NULL,       -- "FGV" | "Cebraspe" | "FCC" | "Vunesp" | "Cesgranrio"
  year            INTEGER,
  subject         TEXT NOT NULL,
  topic           TEXT,
  type            TEXT NOT NULL,       -- "CERTO_ERRADO" | "MULTIPLA_ESCOLHA"
  stem            TEXT NOT NULL,
  options         JSONB,               -- ["A) ...", "B) ...", ...]
  correct_answer  TEXT NOT NULL,
  explanation     TEXT,
  difficulty      TEXT,                -- "EASY" | "MEDIUM" | "HARD"
  is_trap         BOOLEAN DEFAULT FALSE,
  trap_pattern    TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

### Tabela: `user_answers` (respostas do usuário)
```sql
CREATE TABLE user_answers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES profiles(id) ON DELETE CASCADE,
  question_id     UUID REFERENCES questions(id),
  selected        TEXT NOT NULL,
  is_correct      BOOLEAN NOT NULL,
  time_ms         INTEGER,
  answered_at     TIMESTAMPTZ DEFAULT NOW()
);
```

### Tabela: `flashcards`
```sql
CREATE TABLE flashcards (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES profiles(id) ON DELETE CASCADE,
  front           TEXT NOT NULL,
  back            TEXT NOT NULL,
  subject         TEXT,
  topic           TEXT,
  -- SM-2 Algorithm fields
  repetitions     INTEGER DEFAULT 0,
  easiness_factor NUMERIC DEFAULT 2.5,
  interval_days   INTEGER DEFAULT 1,
  next_review_at  TIMESTAMPTZ DEFAULT NOW(),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

### Tabela: `study_sessions`
```sql
CREATE TABLE study_sessions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID REFERENCES profiles(id) ON DELETE CASCADE,
  date                DATE NOT NULL,
  duration_minutes    INTEGER,
  questions_answered  INTEGER DEFAULT 0,
  correct_answers     INTEGER DEFAULT 0,
  subjects_studied    TEXT[],
  created_at          TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 5. FLUXO DE AUTENTICAÇÃO MOBILE

```
1. App abre → checar SecureStorage por token
2. Se token existir → GET /api/auth/session (Bearer {token})
   - 200 authenticated: true → ir para Home
   - 401 → limpar storage → ir para Onboarding/Login
3. Se não tiver token → mostrar Onboarding ou Login
4. Login com email/senha → POST /api/auth/login → salvar token no SecureStorage
5. Login com Google → abrir OAuth no browser nativo:
   URL: https://argus-edu.vercel.app/api/auth/google (ou Supabase OAuth URL)
   Deep link callback: br.com.argus.app://auth/callback?code=XXXXX
   → trocar code por session via Supabase SDK
6. Logout → DELETE /api/auth/logout + limpar SecureStorage
```

> [!IMPORTANT]
> **NUNCA** salvar tokens em `AsyncStorage` sem criptografia. Use `react-native-keychain` (React Native) ou `@capacitor/preferences` com criptografia, ou `expo-secure-store` (Expo).

### Deep Link OAuth
```
Scheme:   br.com.argus.app
Callback: br.com.argus.app://auth/callback
```
Configurar no AndroidManifest.xml e Info.plist ao criar o projeto nativo.

---

## 6. DESIGN SYSTEM

### Paleta de Cores (manter do web)
```css
/* Argus Brand — Dark Theme (default) */
--bg:              #060913;        /* Fundo principal */
--bg-elevated:     #0D1117;        /* Cards, Modais */
--bg-card:         #111827;        /* Cards secundários */
--accent-primary:  #6C47FF;        /* Roxo Argus (botões primários, destaques) */
--accent-blue:     #3B82F6;        /* Azul IA / Gemini */
--accent-green:    #10B981;        /* Acerto, sucesso */
--accent-red:      #EF4444;        /* Erro, alerta crítico */
--accent-amber:    #F59E0B;        /* Aviso, progresso parcial */
--text-primary:    #F9FAFB;
--text-secondary:  #9CA3AF;
--text-muted:      #4B5563;
--border:          #1F2937;
--border-active:   #6C47FF;

/* Light Theme (opcional) */
--bg-light:        #F8F9FA;
--text-light:      #111827;
```

### Tipografia
```
Fontes recomendadas para mobile:
- Títulos/Display: Inter Bold / SF Pro Display (iOS) / Roboto Bold (Android)
- Corpo: Inter Regular ou sistema
- Código/Artigos: Fira Code / JetBrains Mono (para Vade Mecum)

Escala de tamanhos:
- xs:  11px
- sm:  13px
- base:14px  ← corpo de texto padrão
- md:  16px
- lg:  18px
- xl:  22px
- 2xl: 28px
- 3xl: 36px  ← títulos de seção
```

### Border Radius
```
sm:   8px   (chips, tags)
md:  12px   (inputs, botões menores)
lg:  16px   (cards padrão)
xl:  24px   (cards hero, modais)
pill: 999px (botões primários, badges)
```

### Ícones
Usar **Lucide Icons** (mesmos do web) — disponível como `lucide-react-native` ou equivalente.

---

## 7. GUARDIÃO COGNITIVO — Lógica de Negócio

Os 7 animais guardiões são arquétipos cognitivos que personalizam a experiência. Cada usuário escolhe um na onboarding (Etapa 4).

```typescript
export const GUARDIANS = [
  {
    id: 'gaviao',
    name: 'Gavião Real',
    emoji: '🦅',
    archetype: 'AUDITOR_IMPLACAVEL',
    superpower: 'Radar de Inconsistências & Números',
    quote: '"Nenhum centavo nem detalhe de edital escapa ao olhar clínico."',
    stats: { focus: 96, speed: 84, resilience: 90, strategy: 97 },
    bonus: '+18% Imunidade a Pegadinhas — Dir. Administrativo, Português FGV/Cebraspe',
    idealBancas: ['FGV', 'Cebraspe'],
  },
  {
    id: 'coruja',
    name: 'Coruja',
    emoji: '🦉',
    archetype: 'ESTRATEGISTA_SILENCIOSO',
    superpower: 'Memória Fotográfica de Leis e Artigos',
    quote: '"Vejo tudo, processo tudo, esqueço nada."',
    stats: { focus: 92, speed: 70, resilience: 85, strategy: 95 },
    bonus: '+22% Retenção em Legislação Tributária e Penal',
    idealBancas: ['FCC', 'Vunesp'],
  },
  {
    id: 'lobo_guara',
    name: 'Lobo-Guará',
    emoji: '🐺',
    archetype: 'RESISTENCIA_DE_ELITE',
    superpower: 'Stamina de Maratona: 8h sem queda de desempenho',
    quote: '"Enquanto outros param, eu acelero."',
    stats: { focus: 88, speed: 80, resilience: 98, strategy: 86 },
    bonus: '+15% Desempenho em Provas com Mais de 100 Questões',
    idealBancas: ['Cebraspe'],
  },
  {
    id: 'leao',
    name: 'Leão',
    emoji: '🦁',
    archetype: 'DOMINANCIA_MENTAL',
    superpower: 'Autoridade em Questões de Alta Dificuldade',
    quote: '"Questão difícil é só a que ainda não aprendi."',
    stats: { focus: 95, speed: 88, resilience: 92, strategy: 90 },
    bonus: '+20% em Questões Nível Difícil (Nível II/III Cebraspe)',
    idealBancas: ['Cebraspe', 'FGV'],
  },
  {
    id: 'raposa',
    name: 'Raposa',
    emoji: '🦊',
    archetype: 'LOGICA_E_ARGUCIA',
    superpower: 'Desmontagem de Distratores em 30 Segundos',
    quote: '"Cada alternativa errada é uma pista para a certa."',
    stats: { focus: 90, speed: 94, resilience: 82, strategy: 97 },
    bonus: '+25% Precisão em Raciocínio Lógico e Interpretação',
    idealBancas: ['FGV', 'Cesgranrio'],
  },
  {
    id: 'onca',
    name: 'Onça',
    emoji: '🐆',
    archetype: 'VELOCIDADE_DE_PROVA',
    superpower: 'Resposta Acelerada com Alta Precisão sob Pressão',
    quote: '"Fui treinado para vencer no tempo que os outros travam."',
    stats: { focus: 85, speed: 99, resilience: 88, strategy: 85 },
    bonus: '+30% Velocidade Média por Questão (< 90s/questão)',
    idealBancas: ['Cebraspe', 'Vunesp'],
  },
  {
    id: 'fenix',
    name: 'Fênix',
    emoji: '🔥',
    archetype: 'IMORTAL_DA_POSSE',
    superpower: 'Regeneração Cognitiva Pós-Derrota',
    quote: '"Cada reprova foi só o aquecimento."',
    stats: { focus: 93, speed: 85, resilience: 100, strategy: 92 },
    bonus: '+35% Performance Após Revisar Erros no Caderno',
    idealBancas: ['Todas'],
  },
];
```

---

## 8. ALGORITMO SM-2 (Flashcards)

O sistema de repetição espaçada usa o algoritmo **SuperMemo SM-2**:

```typescript
interface Flashcard {
  repetitions: number;      // vezes que acertou consecutivamente
  easinessFactor: number;   // 1.3 a 2.5 (inicia em 2.5)
  intervalDays: number;     // dias até próxima revisão
  nextReviewAt: Date;
}

function calculateNextReview(card: Flashcard, quality: 0 | 1 | 2 | 3 | 4 | 5): Flashcard {
  // quality: 0-2 = errou, 3-5 = acertou (5 = perfeito)
  
  if (quality < 3) {
    // Errou: resetar repetições
    return { ...card, repetitions: 0, intervalDays: 1, nextReviewAt: tomorrow() };
  }

  const newEF = Math.max(
    1.3,
    card.easinessFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
  );

  let newInterval: number;
  if (card.repetitions === 0) newInterval = 1;
  else if (card.repetitions === 1) newInterval = 6;
  else newInterval = Math.round(card.intervalDays * card.easinessFactor);

  return {
    repetitions: card.repetitions + 1,
    easinessFactor: newEF,
    intervalDays: newInterval,
    nextReviewAt: addDays(new Date(), newInterval),
  };
}
```

---

## 9. FLUXO DE ONBOARDING (5 ETAPAS)

| Etapa | Nome | O que coleta |
|---|---|---|
| 1 | Identidade do Guerreiro | Nome completo + Nome de guerra |
| 2 | Escolha da Carreira | Cargo alvo (dropdown por área: Fiscal, Delegado, Magistratura...) |
| 3 | Concurso & Meta | Concurso alvo + Horas/dia disponíveis (slider 1-10h) |
| 4 | Guardião Cognitivo | Escolha do animal (carousel interativo com stats) |
| 5 | O Veredito | Exibe Passaporte de Posse gerado com IA |

### Dados coletados no onboarding:
```typescript
interface OnboardingData {
  fullName: string;         // "Luiz Henrique Barbosa"
  warName: string;          // "Gavião" (apelido de combate)
  career: string;           // "Agente Fiscal de Rendas"
  targetExam: string;       // "SEFA2-SP"
  banca: string;            // "FGV"
  dailyHours: number;       // 4 (horas líquidas/dia)
  focusAreas: string[];     // ["Direito Administrativo", "Português FGV"]
  avatarAnimal: string;     // "gaviao"
}
```

---

## 10. MÓDULOS DO APP (EQUIVALENTES AO WEB)

| ID | Nome Web | Nome Mobile (sugestão) | Descrição |
|---|---|---|---|
| `edital` | Meu Edital Organizado | Meu Edital | Matérias do concurso por importância |
| `simulator` | Simulador de Questões | Treinar | Questões comentadas da banca |
| `mistakes` | Caderno de Erros | Meus Erros | Questões erradas para revisar |
| `vademecum` | Leis & Artigos | Leis | Lei seca destacada |
| `discursivas` | Redação & Discursivas | Redação | Treino + correção com IA |
| `cycle` | Plano de Estudos Diário | Plano | Cronograma automático |
| `flashcards` | Cartões de Memorização | Flashcards | Revisão espaçada SM-2 |
| `radar` | Radar de Concursos | Concursos | Editais abertos e previstos |
| `analytics` | Meu Desempenho | Evolução | Gráficos de performance |
| `copilot` | Tutor IA | Tutor IA | Chat com Gemini especializado |

---

## 11. NAVEGAÇÃO MOBILE RECOMENDADA

### Estrutura de 5 Tabs (Bottom Navigation)
```
Tab 1: 🏠 Início      → Dashboard / Resumo do dia / Passaporte
Tab 2: 🎯 Treinar     → Simulador / Caderno de Erros / Flashcards
Tab 3: 📚 Estudar     → Edital / Plano Diário / Vade Mecum
Tab 4: 🤖 Tutor IA    → Chat com Gemini
Tab 5: 👤 Perfil      → Guardião / Configurações / Plano / Logout
```

### Fluxo de Navegação
```
Splash (1.5s) → Onboarding (1ª vez) → Home
                                    → Home → Modal de Questão → Resultado → Diagnóstico
                                    → Caderno de Erros → Modo Revanche (sessão de revisão)
                                    → Redação → Loading IA (8-20s) → Avaliação
                                    → Tutor IA → Chat streaming
                                    → Radar → Detalhe do Edital
                                    → Perfil → Upgrade de Plano → Checkout
```

---

## 12. VARIÁVEIS DE AMBIENTE

> [!CAUTION]
> Nunca expor `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY` ou chaves de pagamento no bundle do app mobile. Essas variáveis ficam **apenas no backend** (Vercel). O app mobile só usa as chaves `NEXT_PUBLIC_*`.

### Chaves que o mobile pode usar (lado cliente):
```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...  (anon key - segura para cliente)
NEXT_PUBLIC_APP_URL=https://argus-edu.vercel.app
NEXT_PUBLIC_TURNSTILE_SITE_KEY=...        (Cloudflare Turnstile - opcional)
```

### Chaves **exclusivas do backend** (nunca no app):
```env
SUPABASE_SERVICE_ROLE_KEY=...    ← SEGREDO - somente servidor
GEMINI_API_KEY=...               ← SEGREDO - somente servidor
ASAAS_API_KEY=...                ← SEGREDO - somente servidor
SESSION_SIGNING_SECRET=...       ← SEGREDO - somente servidor
ADMIN_API_KEY=...                ← SEGREDO - somente servidor
RESEND_API_KEY=...               ← SEGREDO - somente servidor
```

---

## 13. STACK RECOMENDADA PARA O APP MOBILE

> [!NOTE]
> Esta é a recomendação com base no que já existe no backend. A decisão final é sua.

### Opção A: React Native + Expo (Recomendada ⭐)
**Por quê:** Reutiliza 70% da lógica de negócio do web (TypeScript, hooks, tipos), acesso a todas as libs nativas via Expo SDK, build gerenciado sem Xcode/Android Studio local.
```
Framework:    Expo SDK 52+ (Managed Workflow)
Linguagem:    TypeScript
Navegação:    Expo Router (file-based, igual ao Next.js App Router)
UI:           NativeWind (Tailwind para RN) ou Tamagui
Estado:       Zustand (mesmos stores do web)
Auth/DB:      @supabase/supabase-js (mesmo client do web)
Armazenamento seguro: expo-secure-store
Notificações: expo-notifications
Haptics:      expo-haptics
Ícones:       lucide-react-native
Build CI/CD:  EAS Build (Expo Application Services)
Deploy:       EAS Submit → App Store / Play Store
```

### Opção B: Capacitor + Next.js (Abandonada pelo usuário)
O projeto web já tinha Capacitor 8 configurado, mas foi decidido construir o mobile do zero com UX dedicada.

### Opção C: Flutter (Se quiser máxima performance nativa)
```
Framework:  Flutter 3.x + Dart
Backend:    Mesmo — consume as APIs REST do Vercel
Auth:       supabase_flutter package
State:      Riverpod ou Bloc
```

---

## 14. IDENTIDADE VISUAL DO ARGUS

### Logo
- Símbolo: **Olho de Gavião estilizado** com anel circular fino
- Fundo: `#060913` (azul-preto profundo)
- Anel: `rgba(108, 71, 255, 0.6)` (roxo com transparência)
- Texto: "Argus AI" em fonte sans-serif bold

### App ID / Bundle
```
Android: br.com.argus.app
iOS:     br.com.argus.app
```

### Cores da Splash Screen
```
Fundo:        #060913
Logo central: branco + anel roxo fino
```

---

## 15. CHECKLIST PARA COMEÇAR O APP DO ZERO

- [ ] Criar repositório: `Argus-Mobile` (separado do `Argus`)
- [ ] Iniciar projeto Expo: `npx create-expo-app ArgusApp --template expo-template-blank-typescript`
- [ ] Configurar `app.json` com `bundleIdentifier: "br.com.argus.app"`, `scheme: "argus-app"`
- [ ] Instalar dependências: Supabase, NativeWind, Zustand, Lucide, expo-secure-store, expo-router
- [ ] Copiar `src/lib/types.ts` do web → adaptar para RN
- [ ] Copiar lógica SM-2 (flashcards) → `lib/sm2.ts`
- [ ] Copiar lista de guardiões → `lib/guardians.ts`
- [ ] Copiar lista de questões por banca → `lib/questions/`
- [ ] Configurar deep link `argus-app://auth/callback` no Supabase Dashboard
- [ ] Implementar as 5 telas de onboarding
- [ ] Implementar as 5 tabs de navegação
- [ ] Configurar EAS Build para Android e iOS
- [ ] Configurar GitHub Actions para build automático
- [ ] Publicar na Play Store e App Store

---

## 16. PONTOS DE ATENÇÃO (ERROS A EVITAR)

> [!WARNING]
> **1. Autenticação:** Nunca confiar em estado local para validar plano. Sempre chamar `GET /api/auth/session` ao abrir o app e ao voltar do background.

> [!WARNING]
> **2. Pagamento:** O checkout acontece via webview/browser externo apontando para `https://argus-edu.vercel.app`. **Nunca** criar um checkout novo no app — redirecionar para a URL existente.

> [!WARNING]
> **3. IA:** Todas as chamadas de IA (Tutor, Diagnóstico, Discursiva) passam pelo backend do Vercel. O app mobile **nunca** chama a API do Gemini diretamente — isso exporia a chave.

> [!TIP]
> **4. Offline:** Implementar cache local de flashcards e questões erradas para funcionar sem internet. Supabase tem suporte a realtime sync ao reconectar.

> [!TIP]
> **5. Performance:** A tela de Simulador de Questões deve ter as questões pré-carregadas (prefetch de 10 questões) para eliminar latência entre questões.

---

*Documento gerado em: 23/11/2026 | Projeto Argus Web: https://argus-edu.vercel.app | Repositório: github.com/DevByronKing/Argus*
