import { describe, it, expect, vi } from 'vitest';
import {
  buildNewEditalRadarNotification,
  buildSm2DueNotification,
  buildStreakRisk48hNotification,
  getPushNotificationPreviews,
  isValidExpoPushToken,
  sendExpoPushBatch,
} from '@/lib/pushNotifications';
import {
  computeGuardianProgression,
  DEFAULT_PROGRESSION_STATE,
  redeemTacticalPerk,
  TACTICAL_RANKS,
} from '@/lib/guardianProgression';
import {
  resolveTargetBanca,
  selectPersonalizedDiagnosticBattery,
  SUPPORTED_BANCAS,
} from '@/lib/autoCognitivePipeline';
import {
  ALL_OFFICIAL_QUESTIONS,
  BANCA_QUESTION_COUNTS,
} from '@/lib/questions';
import { POPULAR_TARGETS, ONBOARDING_BANCAS } from '@/components/onboarding/onboardingData';
import { GET as dailyPushGet } from '@/app/api/cron/daily-push/route';

describe('Remote Push Notifications (Expo Push + Daily Cron)', () => {
  it('validates Expo Push Token format strictly', () => {
    expect(isValidExpoPushToken('ExponentPushToken[abcDEF_123-xyz]')).toBe(true);
    expect(isValidExpoPushToken('ExpoPushToken[token_999]')).toBe(true);
    expect(isValidExpoPushToken('invalid-token')).toBe(false);
    expect(isValidExpoPushToken('')).toBe(false);
    expect(isValidExpoPushToken(null)).toBe(false);
  });

  it('builds exact notification payloads for SM-2 due, 48h streak risk, and Radar new edital', () => {
    const token = 'ExponentPushToken[test_user_001]';

    const sm2 = buildSm2DueNotification({
      token,
      warName: 'Byron Silva',
      dueFlashcards: 5,
      pendingMistakes: 2,
    });
    expect(sm2.title).toContain('Byron');
    expect(sm2.title).toContain('7 revisões');
    expect(sm2.data.type).toBe('sm2_due');
    expect(sm2.channelId).toBe('argus-revisao-sm2');

    const streak = buildStreakRisk48hNotification({
      token,
      warName: 'Camila',
      streakDays: 14,
    });
    expect(streak.title).toContain('14 dias');
    expect(streak.body).toContain('48h');
    expect(streak.data.type).toBe('streak_risk_48h');

    const radar = buildNewEditalRadarNotification({
      token,
      examTitle: 'MPU 2026',
      banca: 'FGV',
      vacancies: '420',
      salary: 'R$ 13.994',
    });
    expect(radar.title).toContain('MPU 2026');
    expect(radar.body).toContain('FGV');
    expect(radar.data.type).toBe('new_edital_radar');

    const previews = getPushNotificationPreviews();
    expect(previews).toHaveLength(3);
  });

  it('sends Expo Push batches and captures DeviceNotRegistered invalid tokens', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          { status: 'ok', id: 'ticket-1' },
          {
            status: 'error',
            message: 'not registered',
            details: { error: 'DeviceNotRegistered' },
          },
        ],
      }),
    }) as unknown as typeof fetch;

    const msgs = [
      buildSm2DueNotification({
        token: 'ExponentPushToken[valid_1]',
        warName: 'Ana',
        dueFlashcards: 3,
        pendingMistakes: 0,
      }),
      buildStreakRisk48hNotification({
        token: 'ExponentPushToken[dead_2]',
        warName: 'João',
        streakDays: 5,
      }),
    ];

    const receipt = await sendExpoPushBatch(msgs, mockFetch);
    expect(receipt.sent).toBe(1);
    expect(receipt.failed).toBe(1);
    expect(receipt.invalidTokens).toEqual(['ExponentPushToken[dead_2]']);
  });

  it('rejects unauthenticated requests to /api/cron/daily-push with HTTP 401', async () => {
    const req = new Request('http://localhost:3000/api/cron/daily-push?preview=1', {
      method: 'GET',
    });
    const res = await dailyPushGet(req);
    expect(res.status).toBe(401);
  });
});

describe('Guardian Tactical Progression Engine', () => {
  it('computes Créditos de Precisão (CP) and advances across all 3 tactical ranks', () => {
    const stage1 = computeGuardianProgression({
      metrics: { totalCorrect: 10, totalAnswered: 15, streakDays: 2 },
      mistakes: [{ isOvercome: true }],
      flashcards: [{ repetitions: 3 }],
    });
    // 10*5 + 1*15 + 3*4 + 2*10 = 50 + 15 + 12 + 20 = 97 CP -> Recruta Tático
    expect(stage1.lifetimeCredits).toBe(97);
    expect(stage1.currentRank.id).toBe('recruta');
    expect(stage1.nextRank?.id).toBe('estrategista');

    const stage2 = computeGuardianProgression({
      metrics: { totalCorrect: 40, totalAnswered: 50, streakDays: 7 },
      mistakes: [{ isOvercome: true }, { isOvercome: true }],
      flashcards: [{ repetitions: 10 }],
    });
    // 200 + 30 + 40 + 70 = 340 CP -> Estrategista da Banca
    expect(stage2.lifetimeCredits).toBe(340);
    expect(stage2.currentRank.id).toBe('estrategista');

    const stage3 = computeGuardianProgression({
      metrics: { totalCorrect: 100, totalAnswered: 120, streakDays: 15 },
      mistakes: Array.from({ length: 5 }, () => ({ isOvercome: true })),
      flashcards: [{ repetitions: 20 }],
    });
    expect(stage3.lifetimeCredits).toBeGreaterThanOrEqual(TACTICAL_RANKS[2].minCredits);
    expect(stage3.currentRank.id).toBe('mestre');
    expect(stage3.nextRank).toBeNull();
  });

  it('redeems perks cleanly, blocks insufficient CP, and prevents duplicate one-time perk purchases', () => {
    const rich = computeGuardianProgression({
      metrics: { totalCorrect: 100, totalAnswered: 120, streakDays: 10 },
      state: DEFAULT_PROGRESSION_STATE,
    });
    expect(rich.availableCredits).toBe(600);

    const firstRedeem = redeemTacticalPerk(rich, 'obsidian-frame');
    expect(firstRedeem.ok).toBe(true);
    if (!firstRedeem.ok) return;
    expect(firstRedeem.nextState.obsidianFrameEquipped).toBe(true);
    expect(firstRedeem.nextState.spentCredits).toBe(400);

    const updatedSnapshot = computeGuardianProgression({
      metrics: { totalCorrect: 100, totalAnswered: 120, streakDays: 10 },
      state: firstRedeem.nextState,
    });
    expect(updatedSnapshot.availableCredits).toBe(200);

    // Duplicate one-time perk blocked
    const dupRedeem = redeemTacticalPerk(updatedSnapshot, 'obsidian-frame');
    expect(dupRedeem.ok).toBe(false);

    // Insufficient credits blocked (extra-essay costs 250 CP, only 200 left)
    const tooExpensive = redeemTacticalPerk(updatedSnapshot, 'extra-essay');
    expect(tooExpensive.ok).toBe(false);
  });
});

describe('Anamnesis <-> Tasting 8-Banca Alignment', () => {
  it('supports all 8 canonical bancas in both Anamnesis and cognitive pipeline', () => {
    expect(SUPPORTED_BANCAS).toHaveLength(8);
    expect(ONBOARDING_BANCAS).toHaveLength(8);

    for (const banca of ONBOARDING_BANCAS) {
      expect(resolveTargetBanca({ targetBanca: banca }, null)).toBe(banca);
      const hasPopularTarget = POPULAR_TARGETS.some((t) => t.banca === banca);
      expect(hasPopularTarget).toBe(true);
    }

    expect(resolveTargetBanca({ targetExamTitle: 'EBSERH Enfermeiro' }, null)).toBe('IBFC');
    expect(resolveTargetBanca({ targetExamTitle: 'PC-GO Agente' }, null)).toBe('Instituto AOCP');
    expect(resolveTargetBanca({ targetExamTitle: 'CRM-DF Assistente' }, null)).toBe('Quadrix');
  });

  it('delivers >= 1,000 strictly unique official questions across all 8 bancas with zero duplicates', () => {
    expect(ALL_OFFICIAL_QUESTIONS.length).toBeGreaterThanOrEqual(1000);
    expect(BANCA_QUESTION_COUNTS.Total).toBe(ALL_OFFICIAL_QUESTIONS.length);

    const uniqueIds = new Set(ALL_OFFICIAL_QUESTIONS.map((q) => q.id));
    expect(uniqueIds.size).toBe(ALL_OFFICIAL_QUESTIONS.length);

    const uniqueNormalizedStatements = new Set(
      ALL_OFFICIAL_QUESTIONS.map((q) =>
        q.statement.trim().toLowerCase().replace(/\s+/g, ' ')
      )
    );
    expect(uniqueNormalizedStatements.size).toBe(ALL_OFFICIAL_QUESTIONS.length);

    for (const q of ALL_OFFICIAL_QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      const correctCount = q.options.filter((o) => o.isCorrect).length;
      expect(correctCount).toBe(1);
      expect(q.explanation.trim().length).toBeGreaterThan(20);
    }

    for (const banca of SUPPORTED_BANCAS) {
      const count = BANCA_QUESTION_COUNTS[banca];
      expect(count).toBeGreaterThanOrEqual(60);

      const { banca: resolvedBanca, battery } = selectPersonalizedDiagnosticBattery(
        ALL_OFFICIAL_QUESTIONS,
        { targetBanca: banca },
        null
      );
      expect(resolvedBanca).toBe(banca);
      expect(battery).toHaveLength(7);
      expect(battery.every((q) => q.banca === banca)).toBe(true);
    }
  });
});
