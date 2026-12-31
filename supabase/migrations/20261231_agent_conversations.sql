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
