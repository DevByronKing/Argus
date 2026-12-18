-- ==============================================================================
-- Migration: 20-Item Security Hardening (RLS Granular & Trigger INSERT/UPDATE)
-- Data: 2026-12-09
-- Execute no SQL Editor do Supabase para bloquear auto-promoção no perfil via INSERT/DELETE.
-- ==============================================================================

ALTER TABLE public.profiles
  ALTER COLUMN subscription_status SET DEFAULT 'inactive';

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
  -- Em funções SECURITY DEFINER, current_user é o owner (postgres) e nunca deve ser usado para autorizar o chamador.
  IF v_jwt_role != 'service_role'
     AND (v_jwt_claims <> '' OR session_user NOT IN ('postgres', 'supabase_admin')) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.subscription_tier := 'aspirante';
      NEW.subscription_status := 'inactive';
      NEW.daily_ai_requests_count := 0;
    ELSE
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
      IF (to_jsonb(NEW) ->> 'role') IS DISTINCT FROM (to_jsonb(OLD) ->> 'role')
         OR (to_jsonb(NEW) ->> 'is_admin') IS DISTINCT FROM (to_jsonb(OLD) ->> 'is_admin') THEN
        RAISE EXCEPTION 'Elevação de privilégio administrativo proibida pelo banco de dados.';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_rate_limit(TEXT, INT, BIGINT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_rate_limit(TEXT, INT, BIGINT) TO service_role;

DROP POLICY IF EXISTS "Public anonymous insert for leads" ON public.leads;
CREATE POLICY "Public anonymous insert for leads" ON public.leads
  FOR INSERT TO anon
  WITH CHECK (true);

DROP INDEX IF EXISTS public.idx_cache_lookup;
DROP INDEX IF EXISTS public.idx_flashcards_user_next_review;

DROP TRIGGER IF EXISTS trg_protect_profile_subscription ON public.profiles;
CREATE TRIGGER trg_protect_profile_subscription
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_subscription_fields();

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
