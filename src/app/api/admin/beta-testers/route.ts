import { NextResponse } from 'next/server';
import { assertServerAdmin } from '@/lib/adminAuth';
import {
  getSupabaseServiceRole,
  isSupabaseConfigured,
  isSupabaseServiceRoleConfigured,
} from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const ALLOWED_PLANS = new Set(['aspirante', 'lancamento', 'pro', 'elite', 'black']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(req: Request) {
  const adminCheck = await assertServerAdmin(req, '/api/admin/beta-testers');
  if (!adminCheck.authorized) {
    return NextResponse.json(
      { success: false, error: adminCheck.error || 'Acesso administrativo negado.' },
      { status: adminCheck.status }
    );
  }

  if (!isSupabaseConfigured() || !isSupabaseServiceRoleConfigured()) {
    return NextResponse.json({
      success: true,
      supabaseReady: false,
      profiles: [],
      warning: 'SUPABASE_SERVICE_ROLE_KEY não configurada no servidor.',
    });
  }

  const client = getSupabaseServiceRole();
  if (!client) {
    return NextResponse.json({
      success: true,
      supabaseReady: false,
      profiles: [],
      warning: 'Cliente Supabase Service Role indisponível.',
    });
  }

  const { data, error } = await client
    .from('profiles')
    .select('id, email, full_name, war_name, subscription_tier, subscription_status, updated_at')
    .order('updated_at', { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json(
      { success: false, error: `Erro ao consultar perfis: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    supabaseReady: true,
    profiles: Array.isArray(data) ? data : [],
  });
}

export async function POST(req: Request) {
  const adminCheck = await assertServerAdmin(req, '/api/admin/beta-testers');
  if (!adminCheck.authorized) {
    return NextResponse.json(
      { success: false, error: adminCheck.error || 'Acesso administrativo negado.' },
      { status: adminCheck.status }
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Payload JSON inválido.' }, { status: 400 });
  }

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const action = body?.action === 'revoke' ? 'revoke' : 'grant';
  const rawPlan = typeof body?.plan === 'string' ? body.plan.trim().toLowerCase() : 'pro';

  if (!email || !EMAIL_REGEX.test(email)) {
    return NextResponse.json({ success: false, error: 'Informe um e-mail válido.' }, { status: 400 });
  }

  if (!ALLOWED_PLANS.has(rawPlan)) {
    return NextResponse.json({ success: false, error: 'Plano inválido.' }, { status: 400 });
  }

  if (!isSupabaseConfigured() || !isSupabaseServiceRoleConfigured()) {
    return NextResponse.json(
      { success: false, error: 'SUPABASE_SERVICE_ROLE_KEY não configurada no servidor.' },
      { status: 503 }
    );
  }

  const client = getSupabaseServiceRole();
  if (!client) {
    return NextResponse.json(
      { success: false, error: 'Cliente Supabase Service Role indisponível.' },
      { status: 503 }
    );
  }

  const { data: matches, error: findErr } = await client
    .from('profiles')
    .select('id, email, full_name, war_name, subscription_tier, subscription_status')
    .ilike('email', email)
    .limit(1);

  if (findErr) {
    return NextResponse.json(
      { success: false, error: `Falha ao localizar usuário: ${findErr.message}` },
      { status: 500 }
    );
  }

  const profile = Array.isArray(matches) && matches.length > 0 ? matches[0] : null;
  if (!profile) {
    return NextResponse.json(
      {
        success: false,
        error:
          'Nenhuma conta encontrada com este e-mail. Peça para o testador criar a conta no Argus primeiro e clique em Liberar novamente.',
      },
      { status: 404 }
    );
  }

  const isRevoke = action === 'revoke' || rawPlan === 'aspirante';
  const nextTier = isRevoke ? 'aspirante' : rawPlan;
  const nextStatus = isRevoke ? 'inactive' : 'active';
  const updatedAt = new Date().toISOString();

  const { data: updated, error: updateErr } = await client
    .from('profiles')
    .update({
      subscription_tier: nextTier,
      subscription_status: nextStatus,
      updated_at: updatedAt,
    })
    .eq('id', profile.id)
    .select('id, email, full_name, war_name, subscription_tier, subscription_status, updated_at')
    .single();

  if (updateErr) {
    return NextResponse.json(
      { success: false, error: `Falha ao atualizar assinatura: ${updateErr.message}` },
      { status: 500 }
    );
  }

  console.info('[ADMIN_BETA_ACCESS_UPDATED]', {
    actor: adminCheck.email || adminCheck.method,
    targetEmail: email,
    action,
    subscription_tier: nextTier,
    subscription_status: nextStatus,
  });

  return NextResponse.json({
    success: true,
    message: isRevoke
      ? `Acesso revogado para ${email} (aspirante / inactive).`
      : `Acesso ${nextTier.toUpperCase()} liberado para ${email}!`,
    profile: updated,
  });
}
