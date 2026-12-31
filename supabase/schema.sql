-- ==============================================================================
-- ARGUS - SUPABASE POSTGRESQL SCHEMA (CUSTO ZERO & ALTA ESCALABILIDADE)
-- Architecture, RLS Policies, and SDD/TDD Guardrails validated via AI Agents
-- (see .agents/skills/sdd-tdd-guardrails-agent-rules & .agents/plugins/cognitive-focus-plugin)
-- ==============================================================================

-- 1. Enable Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 2. Profiles Table (extends Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  email TEXT NOT NULL,
  target_exam TEXT,
  study_methodology TEXT DEFAULT 'ciclo_meirelles',
  daily_hours_goal NUMERIC DEFAULT 3.0,
  streak_days INT DEFAULT 1,
  subscription_tier TEXT DEFAULT 'aspirante', -- 'aspirante', 'pro', 'elite', 'black', 'lancamento'
  subscription_status TEXT DEFAULT 'inactive',
  avatar_animal TEXT DEFAULT 'coruja', -- 'coruja', 'lobo', 'gaviao', 'leao', 'raposa', 'onca', 'fenix'
  war_name TEXT DEFAULT 'Futuro Servidor',
  daily_ai_requests_count INT DEFAULT 0,
  daily_ai_requests_reset_at DATE DEFAULT CURRENT_DATE,
  expo_push_token TEXT,
  push_platform TEXT CHECK (push_platform IN ('ios', 'android', 'web')),
  push_enabled BOOLEAN DEFAULT true NOT NULL,
  last_study_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  last_push_sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2.1 Auto-create Profile on Supabase Auth Signup (Trigger)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', 'Futuro Servidor')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2.2 Blindagem de Segurança RLS: Proteção contra Elevação de Privilégio no Perfil
CREATE OR REPLACE FUNCTION public.protect_profile_subscription_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_jwt_claims TEXT := COALESCE(current_setting('request.jwt.claims', true), '');
  v_jwt_role TEXT := COALESCE(
    NULLIF(current_setting('request.jwt.claim.role', true), ''),
    CASE WHEN v_jwt_claims <> '' THEN v_jwt_claims::json ->> 'role' ELSE '' END,
    ''
  );
BEGIN
  -- Nota: em funções SECURITY DEFINER, current_user é o dono da função (postgres), não o chamador.
  -- Por isso validamos estritamente a claim JWT do PostgREST (service_role) e session_user apenas fora do PostgREST.
  IF v_jwt_role != 'service_role'
     AND (v_jwt_claims <> '' OR session_user NOT IN ('postgres', 'supabase_admin')) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.subscription_tier := 'aspirante';
      NEW.subscription_status := 'inactive';
      NEW.daily_ai_requests_count := 0;
    ELSE
      -- Impede alteração fraudulenta de plano, status ou contadores de IA por usuários comuns
      IF NEW.subscription_tier IS DISTINCT FROM OLD.subscription_tier THEN
        RAISE EXCEPTION 'Apenas o backend de pagamentos autorizado pode alterar o plano de assinatura.';
      END IF;
      IF NEW.subscription_status IS DISTINCT FROM OLD.subscription_status THEN
        RAISE EXCEPTION 'Apenas o backend de pagamentos autorizado pode alterar o status da assinatura.';
      END IF;
      IF NEW.daily_ai_requests_count IS DISTINCT FROM OLD.daily_ai_requests_count
         AND NEW.daily_ai_requests_reset_at = OLD.daily_ai_requests_reset_at THEN
        RAISE EXCEPTION 'Apenas o motor autorizado de IA pode alterar os contadores diários de consumo.';
      END IF;
      -- Blindagem adicional contra injeção de privilégio administrativo em perfis
      IF (to_jsonb(NEW) ->> 'role') IS DISTINCT FROM (to_jsonb(OLD) ->> 'role')
         OR (to_jsonb(NEW) ->> 'is_admin') IS DISTINCT FROM (to_jsonb(OLD) ->> 'is_admin') THEN
        RAISE EXCEPTION 'Elevação de privilégio administrativo proibida pelo banco de dados.';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_subscription ON public.profiles;
CREATE TRIGGER trg_protect_profile_subscription
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_subscription_fields();

-- 3. Exam Notices (Editais) Table
CREATE TABLE IF NOT EXISTS public.exam_notices (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  institution TEXT NOT NULL,
  banca TEXT NOT NULL,
  role TEXT NOT NULL,
  salary TEXT,
  vacancies INT,
  exam_date DATE,
  pdf_storage_path TEXT,
  parsed_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Question Bank
CREATE TABLE IF NOT EXISTS public.questions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  subject_name TEXT NOT NULL,
  topic_name TEXT NOT NULL,
  banca TEXT NOT NULL,
  year INT NOT NULL,
  institution TEXT NOT NULL,
  statement TEXT NOT NULL,
  code_citation TEXT,
  options JSONB NOT NULL,
  explanation TEXT NOT NULL,
  law_articles TEXT[] DEFAULT '{}',
  cognitive_analysis JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. User Question Attempts & AI Cognitive Diagnosis
CREATE TABLE IF NOT EXISTS public.question_attempts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE NOT NULL,
  selected_option_id TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  time_spent_seconds INT NOT NULL,
  error_type TEXT, -- 'pegadinha_banca', 'lacuna_teorica', 'leitura_apressada', 'curva_esquecimento'
  ai_diagnostic JSONB,
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Spaced Repetition Flashcards (Curva de Ebbinghaus / SM-2)
CREATE TABLE IF NOT EXISTS public.flashcards (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  subject_name TEXT NOT NULL,
  topic_name TEXT NOT NULL,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  error_origin_attempt_id UUID REFERENCES public.question_attempts(id) ON DELETE SET NULL,
  error_origin_question_id UUID REFERENCES public.questions(id) ON DELETE SET NULL,
  next_review_date DATE DEFAULT CURRENT_DATE NOT NULL,
  interval_days INT DEFAULT 1 NOT NULL,
  repetitions INT DEFAULT 0 NOT NULL,
  ease_factor NUMERIC DEFAULT 2.5 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Mistakes Notebook (Caderno de Erros Ativo & Modo Revanche)
CREATE TABLE IF NOT EXISTS public.mistakes_notebook (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE NOT NULL,
  user_personal_note TEXT DEFAULT '',
  is_overcome BOOLEAN DEFAULT false NOT NULL,
  revanche_attempts_count INT DEFAULT 0,
  last_attempt_date DATE DEFAULT CURRENT_DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. AI Diagnostic Cache (Redução de até 85% no Consumo de Tokens Gemini)
CREATE TABLE IF NOT EXISTS public.ai_diagnostic_cache (
  cache_key TEXT PRIMARY KEY,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  selected_option_id TEXT NOT NULL,
  error_type TEXT NOT NULL,
  ai_diagnostic JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. Leads Table (Programmatic SEO & Marketing Capture)
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  target_edital TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. Transactions Table (Asaas Pix / Stripe Checkout)
CREATE TABLE IF NOT EXISTS public.transactions (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  plan_id TEXT NOT NULL,
  billing_cycle TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  payment_method TEXT NOT NULL,
  status TEXT NOT NULL,
  pix_code TEXT,
  provider TEXT NOT NULL,
  user_email TEXT NOT NULL,
  external_id TEXT,
  confirmed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

-- 10.1 Webhook Events Idempotency Table (Resistente a Cold Starts Serverless)
CREATE TABLE IF NOT EXISTS public.webhook_events (
  event_id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  transaction_id TEXT,
  payload_summary JSONB DEFAULT '{}'::jsonb NOT NULL,
  processed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10.2 Server-Only Admin Allowlist (Nunca editável por alunos ou role authenticated/anon)
CREATE TABLE IF NOT EXISTS public.admin_allowlist (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'secops')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.admin_allowlist
  ADD COLUMN IF NOT EXISTS user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE;

-- 10.3 Persistent Security Audit Logs (SIEM Append-Only via service_role)
CREATE TABLE IF NOT EXISTS public.security_audit_logs (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  severity TEXT NOT NULL,
  source_ip TEXT NOT NULL,
  user_id UUID,
  actor_email TEXT,
  route TEXT,
  details JSONB DEFAULT '{}'::jsonb NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10.4 Distributed Rate Limit Counters & Atomic Increment RPC
CREATE TABLE IF NOT EXISTS public.rate_limit_counters (
  rate_key TEXT PRIMARY KEY,
  request_count INT NOT NULL DEFAULT 1,
  reset_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE OR REPLACE FUNCTION public.increment_rate_limit(
  p_key TEXT,
  p_limit INT,
  p_window_ms BIGINT
)
RETURNS TABLE(allowed BOOLEAN, remaining INT, reset_at TIMESTAMP WITH TIME ZONE)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now TIMESTAMP WITH TIME ZONE := timezone('utc'::text, now());
  v_new_reset TIMESTAMP WITH TIME ZONE := v_now + (p_window_ms * INTERVAL '1 millisecond');
  v_count INT;
  v_reset TIMESTAMP WITH TIME ZONE;
BEGIN
  INSERT INTO public.rate_limit_counters (rate_key, request_count, reset_at)
  VALUES (p_key, 1, v_new_reset)
  ON CONFLICT (rate_key) DO UPDATE
    SET request_count = CASE
          WHEN public.rate_limit_counters.reset_at <= v_now THEN 1
          ELSE public.rate_limit_counters.request_count + 1
        END,
        reset_at = CASE
          WHEN public.rate_limit_counters.reset_at <= v_now THEN v_new_reset
          ELSE public.rate_limit_counters.reset_at
        END
  RETURNING public.rate_limit_counters.request_count, public.rate_limit_counters.reset_at
    INTO v_count, v_reset;

  RETURN QUERY SELECT (v_count <= p_limit), GREATEST(0, p_limit - v_count), v_reset;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_rate_limit(TEXT, INT, BIGINT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_rate_limit(TEXT, INT, BIGINT) TO service_role;

-- ==============================================================================
-- 11. ÍNDICES DE ALTA PERFORMANCE (CONSULTAS CRUZADAS SEM TABLE SCANS)
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_flashcards_user_review 
  ON public.flashcards (user_id, next_review_date);

CREATE INDEX IF NOT EXISTS idx_attempts_user_analytics 
  ON public.question_attempts (user_id, is_correct, answered_at DESC);

CREATE INDEX IF NOT EXISTS idx_attempts_question 
  ON public.question_attempts (question_id);

CREATE INDEX IF NOT EXISTS idx_mistakes_user_status 
  ON public.mistakes_notebook (user_id, is_overcome, last_attempt_date DESC);

CREATE INDEX IF NOT EXISTS idx_mistakes_question 
  ON public.mistakes_notebook (question_id);

CREATE INDEX IF NOT EXISTS idx_questions_banca_subject 
  ON public.questions (banca, subject_name, year DESC);

CREATE INDEX IF NOT EXISTS idx_questions_banca_trgm
  ON public.questions USING gin (banca gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_questions_subject_trgm
  ON public.questions USING gin (subject_name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_questions_statement_trgm 
  ON public.questions USING gin (statement gin_trgm_ops);

DROP INDEX IF EXISTS public.idx_cache_lookup;

CREATE INDEX IF NOT EXISTS idx_transactions_user_status 
  ON public.transactions (user_email, status);

CREATE INDEX IF NOT EXISTS idx_transactions_external_id
  ON public.transactions (external_id);

CREATE INDEX IF NOT EXISTS idx_transactions_user_id
  ON public.transactions (user_id);

CREATE INDEX IF NOT EXISTS idx_security_audit_logs_created
  ON public.security_audit_logs (event_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_profiles_email
  ON public.profiles (email);

CREATE INDEX IF NOT EXISTS idx_exam_notices_user 
  ON public.exam_notices (user_id);

-- ==============================================================================
-- 12. ROW LEVEL SECURITY (RLS) POLICIES (IDEMPOTENT)
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mistakes_notebook ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_allowlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limit_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_diagnostic_cache ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can manage their own editais" ON public.exam_notices;
CREATE POLICY "Users can manage their own editais" ON public.exam_notices
  FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own attempts" ON public.question_attempts;
CREATE POLICY "Users can manage their own attempts" ON public.question_attempts
  FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own flashcards" ON public.flashcards;
CREATE POLICY "Users can manage their own flashcards" ON public.flashcards
  FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own mistakes" ON public.mistakes_notebook;
CREATE POLICY "Users can manage their own mistakes" ON public.mistakes_notebook
  FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Anyone authenticated can view questions" ON public.questions;
DROP POLICY IF EXISTS "Authenticated users can view questions" ON public.questions;
CREATE POLICY "Authenticated users can view questions" ON public.questions
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Service role manages questions" ON public.questions;
CREATE POLICY "Service role manages questions" ON public.questions
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone authenticated can read diagnostic cache" ON public.ai_diagnostic_cache;
DROP POLICY IF EXISTS "Authenticated users can insert to diagnostic cache" ON public.ai_diagnostic_cache;
DROP POLICY IF EXISTS "Authenticated users can read diagnostic cache" ON public.ai_diagnostic_cache;
CREATE POLICY "Authenticated users can read diagnostic cache" ON public.ai_diagnostic_cache
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Service role manages diagnostic cache" ON public.ai_diagnostic_cache;
CREATE POLICY "Service role manages diagnostic cache" ON public.ai_diagnostic_cache
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public anonymous insert for leads" ON public.leads;
CREATE POLICY "Public anonymous insert for leads" ON public.leads
  FOR INSERT TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages leads" ON public.leads;
CREATE POLICY "Service role manages leads" ON public.leads
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public read for transactions polling" ON public.transactions;
DROP POLICY IF EXISTS "Owner can view own transactions" ON public.transactions;
CREATE POLICY "Owner can view own transactions" ON public.transactions
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage transactions" ON public.transactions;
CREATE POLICY "Service role can manage transactions" ON public.transactions
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages webhook events" ON public.webhook_events;
CREATE POLICY "Service role manages webhook events" ON public.webhook_events
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages admin allowlist" ON public.admin_allowlist;
CREATE POLICY "Service role manages admin allowlist" ON public.admin_allowlist
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages security audit logs" ON public.security_audit_logs;
CREATE POLICY "Service role manages security audit logs" ON public.security_audit_logs
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages rate limit counters" ON public.rate_limit_counters;
CREATE POLICY "Service role manages rate limit counters" ON public.rate_limit_counters
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- ==============================================================================
-- 13. CATÁLOGO VIVO GLOBAL DE EDITAIS & RADAR DE CONCURSOS (WEB + MOBILE)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.global_exam_notices (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  institution TEXT NOT NULL,
  banca TEXT NOT NULL,
  role TEXT NOT NULL,
  career TEXT NOT NULL DEFAULT 'geral',
  salary TEXT,
  vacancies INT DEFAULT 0,
  exam_date DATE,
  days_remaining INT,
  status TEXT NOT NULL DEFAULT 'previsto',
  pdf_file_name TEXT,
  official_notice_url TEXT,
  subjects JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  source TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.concursos_news (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  institution TEXT NOT NULL,
  banca TEXT NOT NULL DEFAULT 'A definir',
  role TEXT NOT NULL DEFAULT 'Diversos',
  salary TEXT DEFAULT 'A definir',
  vacancies TEXT DEFAULT 'A definir',
  education_level TEXT DEFAULT 'Superior',
  status TEXT NOT NULL DEFAULT 'previsto',
  category TEXT NOT NULL DEFAULT 'administrativa',
  registration_period TEXT,
  exam_date TEXT,
  official_notice_url TEXT,
  source_url TEXT,
  source_name TEXT DEFAULT 'Argus Curadoria',
  location TEXT DEFAULT 'Nacional',
  scope TEXT DEFAULT 'Nacional',
  region TEXT DEFAULT 'Nacional',
  state_code TEXT,
  matched_edital_id TEXT REFERENCES public.global_exam_notices(id) ON DELETE SET NULL,
  key_highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  published_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_global_exam_notices_active
  ON public.global_exam_notices (is_active, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_concursos_news_active
  ON public.concursos_news (is_active, status, published_at DESC);

ALTER TABLE public.global_exam_notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.concursos_news ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active global exam notices" ON public.global_exam_notices;
CREATE POLICY "Public read active global exam notices" ON public.global_exam_notices
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS "Service role manages global exam notices" ON public.global_exam_notices;
CREATE POLICY "Service role manages global exam notices" ON public.global_exam_notices
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public read active concursos news" ON public.concursos_news;
CREATE POLICY "Public read active concursos news" ON public.concursos_news
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS "Service role manages concursos news" ON public.concursos_news;
CREATE POLICY "Service role manages concursos news" ON public.concursos_news
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_profiles_push_active
  ON public.profiles (push_enabled, last_study_at)
  WHERE expo_push_token IS NOT NULL AND push_enabled = true;

DROP INDEX IF EXISTS public.idx_flashcards_user_next_review;

-- ============================================================================
-- Argus Tutor (Agent Spin-off) — Conversas & Mensagens Sincronizadas Cross-App
-- Migration: 20261231_agent_conversations.sql
-- Guardrails: idempotente, RLS estrito (auth.uid() = user_id), Soft Delete only
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS public.agent_conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  app_origin TEXT NOT NULL DEFAULT 'argus_main' CHECK (app_origin IN ('argus_main', 'argus_mobile', 'argus_agent', 'argus_agent_mobile')),
  title TEXT NOT NULL DEFAULT 'Nova conversa',
  exam_context JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.agent_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES public.agent_conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'tool')),
  content TEXT NOT NULL,
  tool_calls JSONB NOT NULL DEFAULT '[]'::jsonb,
  model_used TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_agent_conversations_user_active
  ON public.agent_conversations (user_id, updated_at DESC)
  WHERE is_deleted = false;

CREATE INDEX IF NOT EXISTS idx_agent_messages_conv_created
  ON public.agent_messages (conversation_id, created_at ASC);

ALTER TABLE public.agent_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_messages ENABLE ROW LEVEL SECURITY;

-- agent_conversations: dono apenas SELECT/INSERT/UPDATE (sem DELETE físico; use Soft Delete)
DROP POLICY IF EXISTS "Users can select own agent conversations" ON public.agent_conversations;
CREATE POLICY "Users can select own agent conversations" ON public.agent_conversations
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id AND is_deleted = false);

DROP POLICY IF EXISTS "Users can insert own agent conversations" ON public.agent_conversations;
CREATE POLICY "Users can insert own agent conversations" ON public.agent_conversations
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own agent conversations" ON public.agent_conversations;
CREATE POLICY "Users can update own agent conversations" ON public.agent_conversations
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role manages agent conversations" ON public.agent_conversations;
CREATE POLICY "Service role manages agent conversations" ON public.agent_conversations
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- agent_messages: dono apenas SELECT/INSERT/UPDATE (sem DELETE físico)
DROP POLICY IF EXISTS "Users can select own agent messages" ON public.agent_messages;
CREATE POLICY "Users can select own agent messages" ON public.agent_messages
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own agent messages" ON public.agent_messages;
CREATE POLICY "Users can insert own agent messages" ON public.agent_messages
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own agent messages" ON public.agent_messages;
CREATE POLICY "Users can update own agent messages" ON public.agent_messages
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role manages agent messages" ON public.agent_messages;
CREATE POLICY "Service role manages agent messages" ON public.agent_messages
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);
