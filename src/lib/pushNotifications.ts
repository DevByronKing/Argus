/**
 * Motor de Notificações Push Remotas do Argus (Expo Push API)
 *
 * Dispara 3 gatilhos diários de alta retenção (zero spam):
 * 1. Revisões SM-2 & Modo Revanche vencidas no dia
 * 2. Risco de perda de ofensiva (48h sem estudar)
 * 3. Novo edital publicado no Radar compatível com o foco do aluno
 */

export type PushTriggerType = 'sm2_due' | 'streak_risk_48h' | 'new_edital_radar';

export interface ExpoPushMessage {
  to: string;
  sound: 'default';
  title: string;
  body: string;
  priority?: 'default' | 'normal' | 'high';
  channelId?: string;
  data: {
    type: PushTriggerType;
    route: string;
    [key: string]: string | number | boolean | undefined;
  };
}

export interface ExpoPushReceiptSummary {
  sent: number;
  failed: number;
  invalidTokens: string[];
  errors: string[];
}

const EXPO_PUSH_REGEX = /^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9\-_]+\]$/;

export function isValidExpoPushToken(token: unknown): token is string {
  return typeof token === 'string' && EXPO_PUSH_REGEX.test(token.trim());
}

/**
 * Gatilho 1: Revisões SM-2 & Revanche vencidas no dia
 */
export function buildSm2DueNotification(params: {
  token: string;
  warName?: string | null;
  dueFlashcards: number;
  pendingMistakes: number;
}): ExpoPushMessage {
  const name = (params.warName || 'Futuro Servidor').trim().split(' ')[0];
  const totalDue = Math.max(1, params.dueFlashcards + params.pendingMistakes);
  const parts: string[] = [];
  if (params.dueFlashcards > 0) {
    parts.push(`${params.dueFlashcards} card${params.dueFlashcards > 1 ? 's' : ''} SM-2`);
  }
  if (params.pendingMistakes > 0) {
    parts.push(`${params.pendingMistakes} erro${params.pendingMistakes > 1 ? 's' : ''} na Revanche`);
  }
  const detail = parts.length > 0 ? parts.join(' + ') : `${totalDue} revisões`;

  return {
    to: params.token,
    sound: 'default',
    priority: 'high',
    channelId: 'argus-revisao-sm2',
    title: `🧠 ${name}, ${totalDue} revisões vencem hoje`,
    body: `${detail} aguardando agora. 5 minutos de revisão ativa travam a curva de esquecimento.`,
    data: {
      type: 'sm2_due',
      route: params.pendingMistakes > 0 ? '/mistakes' : '/(tabs)/flashcards',
      dueFlashcards: params.dueFlashcards,
      pendingMistakes: params.pendingMistakes,
    },
  };
}

/**
 * Gatilho 2: Risco de perda de ofensiva (48h sem atividade)
 */
export function buildStreakRisk48hNotification(params: {
  token: string;
  warName?: string | null;
  streakDays: number;
  hoursInactive?: number;
}): ExpoPushMessage {
  const name = (params.warName || 'Futuro Servidor').trim().split(' ')[0];
  const streak = Math.max(1, params.streakDays);

  return {
    to: params.token,
    sound: 'default',
    priority: 'high',
    channelId: 'argus-ofensiva',
    title: `🔥 Sua ofensiva de ${streak} dia${streak > 1 ? 's' : ''} está em risco`,
    body: `${name}, já faz 48h desde seu último treino. Resolva apenas 3 questões rápidas hoje para blindar sua sequência.`,
    data: {
      type: 'streak_risk_48h',
      route: '/(tabs)/simulator',
      streakDays: streak,
      hoursInactive: params.hoursInactive ?? 48,
    },
  };
}

/**
 * Gatilho 3: Novo edital publicado no Radar de Concursos
 */
export function buildNewEditalRadarNotification(params: {
  token: string;
  examTitle: string;
  banca: string;
  vacancies?: string | null;
  salary?: string | null;
  editalId?: string;
}): ExpoPushMessage {
  const details = [
    params.banca && params.banca !== 'A definir' ? `Banca ${params.banca}` : null,
    params.vacancies && params.vacancies !== 'A definir' ? `${params.vacancies} vagas` : null,
    params.salary && params.salary !== 'A definir' ? params.salary : null,
  ]
    .filter(Boolean)
    .join(' • ');

  return {
    to: params.token,
    sound: 'default',
    priority: 'high',
    channelId: 'argus-radar-editais',
    title: `📢 Novo Edital no Radar: ${params.examTitle}`,
    body: details
      ? `${details}. Matriz 80/20 e questões da banca prontas para você atacar hoje.`
      : 'Edital recém-publicado no Radar Argus. Abra para ver as matérias de maior peso e questões da banca.',
    data: {
      type: 'new_edital_radar',
      route: '/radar',
      editalId: params.editalId || '',
      banca: params.banca,
    },
  };
}

/**
 * Gera amostras exatas das 3 notificações push para auditoria e documentação.
 */
export function getPushNotificationPreviews(): Array<{
  trigger: PushTriggerType;
  schedule: string;
  message: ExpoPushMessage;
}> {
  const sampleToken = 'ExponentPushToken[argus_preview_sample]';
  return [
    {
      trigger: 'sm2_due',
      schedule: 'Diário às 09:00 BRT (quando houver flashcards SM-2 vencidos ou erros na Revanche)',
      message: buildSm2DueNotification({
        token: sampleToken,
        warName: 'Byron',
        dueFlashcards: 6,
        pendingMistakes: 3,
      }),
    },
    {
      trigger: 'streak_risk_48h',
      schedule: 'Diário às 09:00 BRT (quando last_study_at ultrapassar 48h)',
      message: buildStreakRisk48hNotification({
        token: sampleToken,
        warName: 'Byron',
        streakDays: 12,
        hoursInactive: 48,
      }),
    },
    {
      trigger: 'new_edital_radar',
      schedule: 'Diário às 09:00 BRT (quando novo edital publicado entrar em concursos_news nas últimas 24h)',
      message: buildNewEditalRadarNotification({
        token: sampleToken,
        examTitle: 'MPU 2026 — Técnico e Analista',
        banca: 'FGV',
        vacancies: '420 + CR',
        salary: 'até R$ 13.994',
        editalId: 'exam-mpu-2026',
      }),
    },
  ];
}

/**
 * Envia lote de notificações pela Expo Push API respeitando chunks de 100 mensagens.
 */
export async function sendExpoPushBatch(
  messages: ExpoPushMessage[],
  fetchImpl: typeof fetch = fetch
): Promise<ExpoPushReceiptSummary> {
  const summary: ExpoPushReceiptSummary = {
    sent: 0,
    failed: 0,
    invalidTokens: [],
    errors: [],
  };

  const validMessages = messages.filter((msg) => isValidExpoPushToken(msg.to));
  if (validMessages.length === 0) return summary;

  const CHUNK_SIZE = 100;
  const expoAccessToken = process.env.EXPO_ACCESS_TOKEN?.trim();

  for (let i = 0; i < validMessages.length; i += CHUNK_SIZE) {
    const chunk = validMessages.slice(i, i + CHUNK_SIZE);
    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      };
      if (expoAccessToken) {
        headers.Authorization = `Bearer ${expoAccessToken}`;
      }

      const res = await fetchImpl('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers,
        body: JSON.stringify(chunk),
        signal: AbortSignal.timeout(10_000),
      });

      if (!res.ok) {
        summary.failed += chunk.length;
        summary.errors.push(`Expo Push HTTP ${res.status}`);
        continue;
      }

      const json = (await res.json()) as {
        data?: Array<{
          status: 'ok' | 'error';
          message?: string;
          details?: { error?: string };
        }>;
      };

      const receipts = Array.isArray(json.data) ? json.data : [];
      receipts.forEach((receipt, idx) => {
        if (receipt.status === 'ok') {
          summary.sent += 1;
        } else {
          summary.failed += 1;
          if (receipt.details?.error === 'DeviceNotRegistered' && chunk[idx]?.to) {
            summary.invalidTokens.push(chunk[idx].to);
          }
          if (receipt.message) {
            summary.errors.push(receipt.message);
          }
        }
      });
    } catch (err) {
      summary.failed += chunk.length;
      summary.errors.push(err instanceof Error ? err.message : 'Expo push request failed');
    }
  }

  return summary;
}
