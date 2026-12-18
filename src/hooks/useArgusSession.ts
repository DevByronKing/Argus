'use client';

import { useState, useEffect } from 'react';
import { getSupabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/useAuthStore';
import { SubscriptionPlan } from '@/lib/types';
import { isFreemiumAllowed } from '@/lib/abTesting';

export function useArgusSession(onPlanSynced: (plan: SubscriptionPlan) => void) {
  const [isServerVerifiedAdmin, setIsServerVerifiedAdmin] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.pathname === '/') {
      const search = window.location.search || '';
      const hash = window.location.hash || '';
      const params = new URLSearchParams(search);
      const isRecoveryUrl =
        hash.includes('type=recovery') ||
        params.get('type') === 'recovery';

      if (isRecoveryUrl) {
        window.location.replace(`/redefinir-senha${search}${hash}`);
        return;
      }

      if (params.get('code')) {
        window.location.replace(`/auth/callback${search}${hash}`);
        return;
      }
    }

    const supabase = getSupabase();
    if (!supabase) return;

    const syncAuthAndPlan = async (
      u: { id: string; email?: string; user_metadata?: Record<string, unknown> },
      accessToken: string
    ) => {
      const fullName = typeof u.user_metadata?.full_name === 'string' ? u.user_metadata.full_name : undefined;
      const metaName = typeof u.user_metadata?.name === 'string' ? u.user_metadata.name : undefined;
      const name = fullName || metaName || u.email?.split('@')[0] || 'Aluno Concurseiro';

      useAuthStore.getState().setAuth(
        {
          id: u.id,
          email: u.email || '',
          name,
          role: 'student',
        },
        accessToken
      );

      // Reconcilia assinatura confirmada no backend e garante cookie HMAC argus_user_access
      let syncedViaBackend = false;
      try {
        const sessRes = await fetch('/api/auth/session', {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: 'no-store',
        });
        const sessData = await sessRes.json().catch(() => null);
        if (sessRes.ok && sessData?.authenticated) {
          setIsServerVerifiedAdmin(Boolean(sessData.isAdmin === true));
          const backendTier = sessData.user?.profile?.subscription_tier;
          const backendStatus = sessData.user?.profile?.subscription_status;
          if (
            backendStatus === 'active' &&
            backendTier &&
            ['lancamento', 'pro', 'elite', 'black'].includes(backendTier)
          ) {
            onPlanSynced(backendTier as SubscriptionPlan);
          } else {
            onPlanSynced('aspirante');
            try {
              localStorage.removeItem('argus_plan');
              localStorage.removeItem('aprovalens_plan');
            } catch {}
          }
          syncedViaBackend = true;
        }
      } catch {}

      if (!syncedViaBackend) {
        try {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('subscription_tier, subscription_status')
            .eq('id', u.id)
            .single();

          if (
            profileData &&
            profileData.subscription_status === 'active' &&
            ['lancamento', 'pro', 'elite', 'black'].includes(profileData.subscription_tier)
          ) {
            onPlanSynced(profileData.subscription_tier as SubscriptionPlan);
          } else {
            onPlanSynced('aspirante');
            try {
              localStorage.removeItem('argus_plan');
              localStorage.removeItem('aprovalens_plan');
            } catch {}
          }
        } catch {
          onPlanSynced('aspirante');
        }
      }
    };

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        syncAuthAndPlan(session.user, session.access_token);
        return;
      }
      // Fallback caso o usuário tenha logado via cookie httpOnly (/api/auth/login) sem sessão no SDK local
      try {
        const res = await fetch('/api/auth/session', { cache: 'no-store' });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.authenticated && data.user) {
          setIsServerVerifiedAdmin(Boolean(data.isAdmin === true));
          const prof = data.user.profile;
          useAuthStore.getState().setAuth(
            {
              id: data.user.id,
              email: data.user.email || '',
              name: prof?.full_name || data.user.email?.split('@')[0] || 'Aluno Concurseiro',
              role: data.isAdmin ? 'admin' : 'student',
            },
            useAuthStore.getState().token || 'cookie_session'
          );
          if (
            prof?.subscription_status === 'active' &&
            prof.subscription_tier &&
            ['lancamento', 'pro', 'elite', 'black'].includes(prof.subscription_tier)
          ) {
            onPlanSynced(prof.subscription_tier as SubscriptionPlan);
          } else {
            onPlanSynced('aspirante');
          }
        }
      } catch {}
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        event === 'PASSWORD_RECOVERY' &&
        typeof window !== 'undefined' &&
        !window.location.pathname.startsWith('/redefinir-senha') &&
        !window.location.pathname.startsWith('/reset-password')
      ) {
        window.location.replace('/redefinir-senha');
        return;
      }

      if (session?.user) {
        syncAuthAndPlan(session.user, session.access_token);
      } else if (event === 'SIGNED_OUT') {
        useAuthStore.getState().logout();
        setIsServerVerifiedAdmin(false);
        if (!isFreemiumAllowed()) {
          onPlanSynced('aspirante');
        }
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, [onPlanSynced]);

  return { isServerVerifiedAdmin };
}
