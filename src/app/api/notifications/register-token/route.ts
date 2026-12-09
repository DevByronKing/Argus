import { NextResponse } from 'next/server';
import { checkDistributedRateLimit, getClientIp } from '@/lib/rateLimiter';
import { resolveServerUserSession } from '@/lib/serverSession';
import { getSupabaseServiceRole, isSupabaseServiceRoleConfigured } from '@/lib/supabase';
import { isValidExpoPushToken } from '@/lib/pushNotifications';

export const dynamic = 'force-dynamic';

/**
 * POST /api/notifications/register-token
 * Salva o Expo Push Token no perfil do usuário autenticado (tabela public.profiles).
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = await checkDistributedRateLimit({
    key: `push-register:ip:${ip}`,
    limit: 20,
    windowMs: 60_000,
    ip,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, error: 'Muitas tentativas de registro de notificações. Aguarde 1 minuto.' },
      { status: 429 }
    );
  }

  const session = await resolveServerUserSession(request, '/api/notifications/register-token');
  if (!session.authenticated || !session.userId) {
    return NextResponse.json(
      { success: false, error: 'Autenticação obrigatória para registrar token push.' },
      { status: 401 }
    );
  }

  let body: { token?: string; platform?: string; enabled?: boolean } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Payload JSON inválido.' }, { status: 400 });
  }

  const token = typeof body.token === 'string' ? body.token.trim() : '';
  if (!isValidExpoPushToken(token)) {
    return NextResponse.json(
      {
        success: false,
        error: 'Token Expo Push inválido. Formato esperado: ExponentPushToken[...] ou ExpoPushToken[...].',
      },
      { status: 400 }
    );
  }

  const platform =
    body.platform === 'ios' || body.platform === 'android' || body.platform === 'web'
      ? body.platform
      : 'android';
  const enabled = body.enabled !== false;

  if (!isSupabaseServiceRoleConfigured()) {
    return NextResponse.json({
      success: true,
      persisted: false,
      message: 'Token validado (Supabase service_role não configurado neste ambiente).',
    });
  }

  const supabase = getSupabaseServiceRole();
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Supabase indisponível.' }, { status: 503 });
  }

  const nowIso = new Date().toISOString();
  const { error } = await supabase
    .from('profiles')
    .update({
      expo_push_token: token,
      push_platform: platform,
      push_enabled: enabled,
      last_study_at: nowIso,
      updated_at: nowIso,
    })
    .eq('id', session.userId);

  if (error) {
    return NextResponse.json(
      { success: false, error: `Falha ao salvar token push: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    persisted: true,
    platform,
    enabled,
  });
}

/**
 * DELETE /api/notifications/register-token
 * Desativa notificações push remotas para o usuário autenticado.
 */
export async function DELETE(request: Request) {
  const session = await resolveServerUserSession(request, '/api/notifications/register-token');
  if (!session.authenticated || !session.userId) {
    return NextResponse.json(
      { success: false, error: 'Autenticação obrigatória.' },
      { status: 401 }
    );
  }

  const supabase = getSupabaseServiceRole();
  if (!supabase) {
    return NextResponse.json({ success: true, persisted: false });
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      expo_push_token: null,
      push_enabled: false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', session.userId);

  if (error) {
    return NextResponse.json(
      { success: false, error: `Falha ao remover token push: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, disabled: true });
}
