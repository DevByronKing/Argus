import { NextResponse } from 'next/server';
import { assertServerAdmin } from '@/lib/adminAuth';
import { getSupabaseServiceRole, isSupabaseServiceRoleConfigured } from '@/lib/supabase';
import {
  buildNewEditalRadarNotification,
  buildSm2DueNotification,
  buildStreakRisk48hNotification,
  getPushNotificationPreviews,
  isValidExpoPushToken,
  sendExpoPushBatch,
  type ExpoPushMessage,
} from '@/lib/pushNotifications';
import { measureLatency } from '@/lib/logger';

export const dynamic = 'force-dynamic';

async function isAuthorizedCronOrAdmin(request: Request): Promise<boolean> {
  const configuredCronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get('authorization');
  if (configuredCronSecret && authHeader === `Bearer ${configuredCronSecret}`) {
    return true;
  }

  const adminCheck = await assertServerAdmin(request, '/api/cron/daily-push');
  return adminCheck.authorized;
}

interface ProfilePushRow {
  id: string;
  war_name: string | null;
  full_name: string | null;
  target_exam: string | null;
  streak_days: number | null;
  expo_push_token: string | null;
  push_enabled: boolean | null;
  last_study_at: string | null;
  last_push_sent_at: string | null;
}

interface RecentEditalRow {
  id: string;
  title: string;
  banca: string;
  vacancies: string | null;
  salary: string | null;
  status: string;
  published_at: string;
}

async function runDailyPush(request: Request) {
  return measureLatency('/api/cron/daily-push', async () => {
    const authorized = await isAuthorizedCronOrAdmin(request);
    if (!authorized) {
      return NextResponse.json(
        { success: false, error: 'Autorização CRON_SECRET ou Admin necessária.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const isPreviewOnly = searchParams.get('preview') === '1';

    if (isPreviewOnly) {
      return NextResponse.json({
        success: true,
        preview: true,
        notifications: getPushNotificationPreviews(),
      });
    }

    if (!isSupabaseServiceRoleConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error: 'SUPABASE_SERVICE_ROLE_KEY não configurada.',
          samplePreviews: getPushNotificationPreviews(),
        },
        { status: 503 }
      );
    }

    const supabase = getSupabaseServiceRole();
    if (!supabase) {
      return NextResponse.json({ success: false, error: 'Supabase indisponível.' }, { status: 503 });
    }

    const now = Date.now();
    const todayDate = new Date(now).toISOString().split('T')[0];
    const cutoff48hIso = new Date(now - 48 * 3600_000).toISOString();
    const cutoff24hIso = new Date(now - 24 * 3600_000).toISOString();
    const antiSpam18hMs = 18 * 3600_000;

    // 1. Carrega perfis com token Expo Push ativo
    const { data: profilesRaw, error: profileErr } = await supabase
      .from('profiles')
      .select(
        'id, war_name, full_name, target_exam, streak_days, expo_push_token, push_enabled, last_study_at, last_push_sent_at'
      )
      .eq('push_enabled', true)
      .not('expo_push_token', 'is', null)
      .limit(1000);

    if (profileErr) {
      return NextResponse.json(
        { success: false, error: `Erro ao consultar profiles: ${profileErr.message}` },
        { status: 500 }
      );
    }

    const activeProfiles = ((profilesRaw || []) as ProfilePushRow[]).filter((p) => {
      if (!isValidExpoPushToken(p.expo_push_token)) return false;
      if (p.last_push_sent_at && now - new Date(p.last_push_sent_at).getTime() < antiSpam18hMs) {
        return false;
      }
      return true;
    });

    if (activeProfiles.length === 0) {
      return NextResponse.json({
        success: true,
        eligibleProfiles: 0,
        queuedMessages: 0,
        breakdown: { sm2_due: 0, streak_risk_48h: 0, new_edital_radar: 0 },
      });
    }

    const userIds = activeProfiles.map((p) => p.id);

    // 2. Busca revisões SM-2 vencidas hoje, erros na Revanche e novos editais publicados nas últimas 24h em paralelo
    const [flashcardsRes, mistakesRes, recentEditaisRes] = await Promise.all([
      supabase
        .from('flashcards')
        .select('user_id')
        .in('user_id', userIds)
        .lte('next_review_date', todayDate),
      supabase
        .from('mistakes_notebook')
        .select('user_id')
        .in('user_id', userIds)
        .eq('is_overcome', false),
      supabase
        .from('concursos_news')
        .select('id, title, banca, vacancies, salary, status, published_at')
        .eq('is_active', true)
        .eq('status', 'publicado')
        .gte('published_at', cutoff24hIso)
        .order('published_at', { ascending: false })
        .limit(5),
    ]);

    const dueFlashcardsByUser = new Map<string, number>();
    for (const row of (flashcardsRes.data || []) as Array<{ user_id: string }>) {
      dueFlashcardsByUser.set(row.user_id, (dueFlashcardsByUser.get(row.user_id) || 0) + 1);
    }

    const pendingMistakesByUser = new Map<string, number>();
    for (const row of (mistakesRes.data || []) as Array<{ user_id: string }>) {
      pendingMistakesByUser.set(row.user_id, (pendingMistakesByUser.get(row.user_id) || 0) + 1);
    }

    const recentEditais = (recentEditaisRes.data || []) as RecentEditalRow[];

    const messages: ExpoPushMessage[] = [];
    const notifiedUserIds: string[] = [];
    const breakdown = {
      sm2_due: 0,
      streak_risk_48h: 0,
      new_edital_radar: 0,
    };

    // Prioridade diária (1 notificação cirúrgica por usuário/dia para evitar fadiga de push):
    // 1) Novo Edital publicado compatível no Radar -> 2) Risco de Ofensiva 48h -> 3) Revisões SM-2/Revanche vencidas
    for (const profile of activeProfiles) {
      const token = profile.expo_push_token!;
      const displayName = profile.war_name || profile.full_name || 'Futuro Servidor';

      // Gatilho 3: Novo edital publicado no Radar nas últimas 24h
      const matchedEdital = recentEditais.find((ed) => {
        if (!profile.target_exam) return true;
        const targetLower = profile.target_exam.toLowerCase();
        const titleLower = ed.title.toLowerCase();
        const bancaLower = (ed.banca || '').toLowerCase();
        return (
          titleLower.includes(targetLower.split(' ')[0]) ||
          (bancaLower.length >= 3 && targetLower.includes(bancaLower))
        );
      }) || recentEditais[0];

      const isInactive48h = Boolean(
        profile.last_study_at && profile.last_study_at <= cutoff48hIso
      );
      const dueFlashcards = dueFlashcardsByUser.get(profile.id) || 0;
      const pendingMistakes = pendingMistakesByUser.get(profile.id) || 0;

      if (matchedEdital) {
        messages.push(
          buildNewEditalRadarNotification({
            token,
            examTitle: matchedEdital.title,
            banca: matchedEdital.banca,
            vacancies: matchedEdital.vacancies,
            salary: matchedEdital.salary,
            editalId: matchedEdital.id,
          })
        );
        breakdown.new_edital_radar += 1;
        notifiedUserIds.push(profile.id);
      } else if (isInactive48h) {
        messages.push(
          buildStreakRisk48hNotification({
            token,
            warName: displayName,
            streakDays: profile.streak_days || 1,
            hoursInactive: 48,
          })
        );
        breakdown.streak_risk_48h += 1;
        notifiedUserIds.push(profile.id);
      } else if (dueFlashcards > 0 || pendingMistakes > 0) {
        messages.push(
          buildSm2DueNotification({
            token,
            warName: displayName,
            dueFlashcards,
            pendingMistakes,
          })
        );
        breakdown.sm2_due += 1;
        notifiedUserIds.push(profile.id);
      }
    }

    const delivery = await sendExpoPushBatch(messages);

    // Atualiza last_push_sent_at e limpa tokens inválidos reportados pela Expo (DeviceNotRegistered)
    if (notifiedUserIds.length > 0) {
      await supabase
        .from('profiles')
        .update({ last_push_sent_at: new Date().toISOString() })
        .in('id', notifiedUserIds);
    }

    if (delivery.invalidTokens.length > 0) {
      await supabase
        .from('profiles')
        .update({ expo_push_token: null, push_enabled: false })
        .in('expo_push_token', delivery.invalidTokens);
    }

    return NextResponse.json({
      success: true,
      eligibleProfiles: activeProfiles.length,
      queuedMessages: messages.length,
      breakdown,
      delivery,
    });
  });
}

export async function GET(request: Request) {
  return runDailyPush(request);
}

export async function POST(request: Request) {
  return runDailyPush(request);
}
