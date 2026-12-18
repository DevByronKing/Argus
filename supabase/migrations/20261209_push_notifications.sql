-- ==============================================================================
-- Migration: Remote Push Notifications (Expo Push API + Daily Cron)
-- Data: 2026-12-09
-- Execute no SQL Editor do Supabase para habilitar notificações remotas no App Mobile.
-- ==============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS expo_push_token TEXT,
  ADD COLUMN IF NOT EXISTS push_platform TEXT CHECK (push_platform IN ('ios', 'android', 'web')),
  ADD COLUMN IF NOT EXISTS push_enabled BOOLEAN DEFAULT true NOT NULL,
  ADD COLUMN IF NOT EXISTS last_study_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  ADD COLUMN IF NOT EXISTS last_push_sent_at TIMESTAMPTZ;

-- Índice parcial para varredura ultrarrápida no Cron diário (apenas usuários com token ativo)
CREATE INDEX IF NOT EXISTS idx_profiles_push_active
  ON public.profiles (push_enabled, last_study_at)
  WHERE expo_push_token IS NOT NULL AND push_enabled = true;

-- Mantém apenas idx_flashcards_user_review (user_id, next_review_date) evitando índice duplicado
CREATE INDEX IF NOT EXISTS idx_flashcards_user_review
  ON public.flashcards (user_id, next_review_date);
DROP INDEX IF EXISTS public.idx_flashcards_user_next_review;
