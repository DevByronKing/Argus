import { SupabaseClient } from '@supabase/supabase-js';

const PAID_TIERS = new Set(['lancamento', 'pro', 'elite', 'black']);

export interface ReconciledSubscription {
  plan: string;
  isActivePaid: boolean;
}

/**
 * Garante que pagamentos confirmados em `public.transactions` (mesmo realizados na Landing Page
 * antes do cadastro/login) sejam automaticamente vinculados e ativados em `public.profiles`.
 */
export async function reconcileConfirmedSubscriptionForUser(
  serviceClient: SupabaseClient | null,
  userId: string,
  email?: string | null,
  options?: { emailConfirmed?: boolean }
): Promise<ReconciledSubscription> {
  if (!serviceClient || !userId) {
    return { plan: 'aspirante', isActivePaid: false };
  }

  const cleanEmail = (email || '').trim().toLowerCase();
  const canMatchByEmail = options?.emailConfirmed !== false;

  try {
    const { data: prof } = await serviceClient
      .from('profiles')
      .select('subscription_tier, subscription_status')
      .eq('id', userId)
      .maybeSingle();

    if (
      prof?.subscription_status === 'active' &&
      prof.subscription_tier &&
      PAID_TIERS.has(prof.subscription_tier)
    ) {
      return { plan: prof.subscription_tier, isActivePaid: true };
    }

    // Se o perfil foi explicitamente cancelado/estornado (chargeback/refund), NUNCA reativa automaticamente
    if (prof?.subscription_status === 'cancelled' || prof?.subscription_status === 'refunded') {
      return { plan: 'aspirante', isActivePaid: false };
    }

    // Busca transação confirmada por user_id ou (apenas se e-mail confirmado) pelo e-mail órfão utilizado no checkout
    let confirmedPlan: string | null = null;
    let matchedTxId: string | null = null;

    const { data: txByUid } = await serviceClient
      .from('transactions')
      .select('id, plan_id')
      .eq('status', 'confirmed')
      .eq('user_id', userId)
      .order('confirmed_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (txByUid?.plan_id && PAID_TIERS.has(txByUid.plan_id)) {
      confirmedPlan = txByUid.plan_id;
      matchedTxId = txByUid.id;
    } else if (cleanEmail && canMatchByEmail) {
      const { data: txByEmail } = await serviceClient
        .from('transactions')
        .select('id, plan_id')
        .eq('status', 'confirmed')
        .ilike('user_email', cleanEmail)
        .order('confirmed_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (txByEmail?.plan_id && PAID_TIERS.has(txByEmail.plan_id)) {
        confirmedPlan = txByEmail.plan_id;
        matchedTxId = txByEmail.id;
      }
    }

    if (confirmedPlan) {
      await serviceClient
        .from('profiles')
        .upsert(
          {
            id: userId,
            email: cleanEmail || undefined,
            subscription_tier: confirmedPlan,
            subscription_status: 'active',
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

      if (matchedTxId) {
        await serviceClient
          .from('transactions')
          .update({ user_id: userId })
          .eq('id', matchedTxId)
          .is('user_id', null);
      }

      return { plan: confirmedPlan, isActivePaid: true };
    }
  } catch {
    // Mantém fallback seguro aspirante
  }

  return { plan: 'aspirante', isActivePaid: false };
}
