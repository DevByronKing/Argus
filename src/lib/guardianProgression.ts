import type { Flashcard, MistakeEntry, UserMetrics } from './types';

/**
 * Motor de Progressão Tática dos Guardiões (Web + Mobile)
 *
 * Filosofia: Gamificação adulta orientada à aprovação.
 * - Sem "comida" ou "roupinhas infantis".
 * - Créditos de Precisão (CP) só crescem com ações que aumentam a nota real:
 *   acertar questões, vencer erros no Modo Revanche, revisar flashcards SM-2 e manter constância.
 * - Recompensas utilitárias que apoiam a jornada até a posse.
 */

export type TacticalRankId = 'recruta' | 'estrategista' | 'mestre';

export interface TacticalRankDefinition {
  id: TacticalRankId;
  stage: 1 | 2 | 3;
  title: string;
  subtitle: string;
  minCredits: number;
  nextThreshold: number | null;
  ringGradient: string;
  badgeClass: string;
  auraHex: string;
}

export interface TacticalPerk {
  id: 'shield-48h' | 'blitz-simulado' | 'extra-essay' | 'obsidian-frame';
  title: string;
  description: string;
  cost: number;
  category: 'protecao' | 'treino' | 'discursiva' | 'insignia';
  oneTime: boolean;
  actionTab?: string;
}

export interface TacticalInsignia {
  id: string;
  label: string;
  requirement: string;
  unlocked: boolean;
}

export interface PersistedProgressionState {
  spentCredits: number;
  unlockedPerks: string[];
  streakShieldCount: number;
  extraEssayCredits: number;
  blitzSimuladosUnlocked: number;
  obsidianFrameEquipped: boolean;
  redemptionHistory: Array<{
    perkId: string;
    cost: number;
    redeemedAt: string;
  }>;
}

export interface GuardianProgressionSnapshot {
  lifetimeCredits: number;
  availableCredits: number;
  spentCredits: number;
  currentRank: TacticalRankDefinition;
  nextRank: TacticalRankDefinition | null;
  progressToNextPercent: number;
  creditsRemainingToNext: number;
  breakdown: {
    fromCorrectAnswers: number;
    fromOvercomeMistakes: number;
    fromSrsReviews: number;
    fromStreakDays: number;
  };
  insignias: TacticalInsignia[];
  state: PersistedProgressionState;
}

export const TACTICAL_PROGRESSION_STORAGE_KEY = 'argus_tactical_progression_v1';

export const TACTICAL_RANKS: TacticalRankDefinition[] = [
  {
    id: 'recruta',
    stage: 1,
    title: 'Recruta Tático',
    subtitle: 'Mapeando pontos cegos e construindo base SM-2',
    minCredits: 0,
    nextThreshold: 200,
    ringGradient: 'from-slate-500 via-blue-500 to-cyan-500',
    badgeClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
    auraHex: '#2563EB',
  },
  {
    id: 'estrategista',
    stage: 2,
    title: 'Estrategista da Banca',
    subtitle: 'Reconhece distratores e reverte erros com consistência',
    minCredits: 200,
    nextThreshold: 600,
    ringGradient: 'from-indigo-500 via-violet-500 to-cyan-400',
    badgeClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    auraHex: '#6366F1',
  },
  {
    id: 'mestre',
    stage: 3,
    title: 'Mestre da Posse',
    subtitle: 'Precisão de aprovado e domínio da curva de retenção',
    minCredits: 600,
    nextThreshold: null,
    ringGradient: 'from-amber-400 via-emerald-400 to-cyan-400',
    badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40',
    auraHex: '#D97706',
  },
];

export const TACTICAL_PERKS: TacticalPerk[] = [
  {
    id: 'shield-48h',
    title: 'Escudo de Ofensiva 48h',
    description: 'Protege sua sequência de estudos por 48h em dias de plantão ou imprevisto.',
    cost: 120,
    category: 'protecao',
    oneTime: false,
  },
  {
    id: 'blitz-simulado',
    title: 'Simulado Relâmpago Calibrado',
    description: 'Desbloqueia bateria cronometrada focada nos seus tópicos de maior risco.',
    cost: 180,
    category: 'treino',
    oneTime: false,
    actionTab: 'simulator',
  },
  {
    id: 'extra-essay',
    title: '+1 Correção Extra de Discursiva',
    description: 'Adiciona 1 crédito tático de correção detalhada com espelho de banca.',
    cost: 250,
    category: 'discursiva',
    oneTime: false,
    actionTab: 'discursivas',
  },
  {
    id: 'obsidian-frame',
    title: 'Moldura Obsidian de Elite',
    description: 'Desbloqueia a aura Obsidian exclusiva no perfil do seu Guardião e Passaporte.',
    cost: 400,
    category: 'insignia',
    oneTime: true,
  },
];

export const DEFAULT_PROGRESSION_STATE: PersistedProgressionState = {
  spentCredits: 0,
  unlockedPerks: [],
  streakShieldCount: 0,
  extraEssayCredits: 0,
  blitzSimuladosUnlocked: 0,
  obsidianFrameEquipped: false,
  redemptionHistory: [],
};

export function loadProgressionState(): PersistedProgressionState {
  if (typeof window === 'undefined') return DEFAULT_PROGRESSION_STATE;
  try {
    const raw = localStorage.getItem(TACTICAL_PROGRESSION_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESSION_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedProgressionState>;
    return {
      spentCredits: Math.max(0, Number(parsed.spentCredits) || 0),
      unlockedPerks: Array.isArray(parsed.unlockedPerks) ? parsed.unlockedPerks : [],
      streakShieldCount: Math.max(0, Number(parsed.streakShieldCount) || 0),
      extraEssayCredits: Math.max(0, Number(parsed.extraEssayCredits) || 0),
      blitzSimuladosUnlocked: Math.max(0, Number(parsed.blitzSimuladosUnlocked) || 0),
      obsidianFrameEquipped: Boolean(parsed.obsidianFrameEquipped),
      redemptionHistory: Array.isArray(parsed.redemptionHistory) ? parsed.redemptionHistory : [],
    };
  } catch {
    return DEFAULT_PROGRESSION_STATE;
  }
}

export function saveProgressionState(state: PersistedProgressionState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TACTICAL_PROGRESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function computeGuardianProgression(params: {
  metrics: Pick<UserMetrics, 'totalCorrect' | 'totalAnswered' | 'streakDays'>;
  mistakes?: Pick<MistakeEntry, 'isOvercome'>[];
  flashcards?: Pick<Flashcard, 'repetitions'>[];
  state?: PersistedProgressionState;
}): GuardianProgressionSnapshot {
  const state = params.state || DEFAULT_PROGRESSION_STATE;
  const overcomeMistakes = (params.mistakes || []).filter((m) => m.isOvercome).length;
  const reviewedFlashcards = (params.flashcards || []).reduce(
    (acc, card) => acc + Math.max(0, Number(card.repetitions) || 0),
    0
  );

  const fromCorrectAnswers = Math.max(0, params.metrics.totalCorrect) * 5;
  const fromOvercomeMistakes = overcomeMistakes * 15;
  const fromSrsReviews = reviewedFlashcards * 4;
  const fromStreakDays = Math.max(0, params.metrics.streakDays) * 10;

  const lifetimeCredits =
    fromCorrectAnswers + fromOvercomeMistakes + fromSrsReviews + fromStreakDays;
  const availableCredits = Math.max(0, lifetimeCredits - state.spentCredits);

  let currentRank = TACTICAL_RANKS[0];
  let nextRank: TacticalRankDefinition | null = TACTICAL_RANKS[1];

  if (lifetimeCredits >= TACTICAL_RANKS[2].minCredits) {
    currentRank = TACTICAL_RANKS[2];
    nextRank = null;
  } else if (lifetimeCredits >= TACTICAL_RANKS[1].minCredits) {
    currentRank = TACTICAL_RANKS[1];
    nextRank = TACTICAL_RANKS[2];
  }

  let progressToNextPercent = 100;
  let creditsRemainingToNext = 0;

  if (nextRank) {
    const span = nextRank.minCredits - currentRank.minCredits;
    const gained = Math.max(0, lifetimeCredits - currentRank.minCredits);
    progressToNextPercent = Math.min(100, Math.round((gained / span) * 100));
    creditsRemainingToNext = Math.max(0, nextRank.minCredits - lifetimeCredits);
  }

  const accuracyPct =
    params.metrics.totalAnswered > 0
      ? Math.round((params.metrics.totalCorrect / params.metrics.totalAnswered) * 100)
      : 0;

  const insignias: TacticalInsignia[] = [
    {
      id: 'first-revanche',
      label: 'Primeira Revanche',
      requirement: 'Vencer 1 erro no Caderno de Erros',
      unlocked: overcomeMistakes >= 1,
    },
    {
      id: 'precision-75',
      label: 'Precisão Cirúrgica',
      requirement: 'Alcançar 75%+ de acertos (mín. 10 questões)',
      unlocked: params.metrics.totalAnswered >= 10 && accuracyPct >= 75,
    },
    {
      id: 'streak-7',
      label: 'Constância 7 Dias',
      requirement: 'Manter ofensiva de 7 dias seguidos',
      unlocked: params.metrics.streakDays >= 7,
    },
    {
      id: 'rank-strategist',
      label: 'Estrategista da Banca',
      requirement: 'Acumular 200 Créditos de Precisão (CP)',
      unlocked: lifetimeCredits >= 200,
    },
    {
      id: 'rank-master',
      label: 'Mestre da Posse',
      requirement: 'Acumular 600 Créditos de Precisão (CP)',
      unlocked: lifetimeCredits >= 600,
    },
  ];

  return {
    lifetimeCredits,
    availableCredits,
    spentCredits: state.spentCredits,
    currentRank,
    nextRank,
    progressToNextPercent,
    creditsRemainingToNext,
    breakdown: {
      fromCorrectAnswers,
      fromOvercomeMistakes,
      fromSrsReviews,
      fromStreakDays,
    },
    insignias,
    state,
  };
}

export function redeemTacticalPerk(
  snapshot: GuardianProgressionSnapshot,
  perkId: TacticalPerk['id']
): { ok: true; nextState: PersistedProgressionState; perk: TacticalPerk } | { ok: false; reason: string } {
  const perk = TACTICAL_PERKS.find((p) => p.id === perkId);
  if (!perk) {
    return { ok: false, reason: 'Recompensa tática não encontrada.' };
  }
  if (perk.oneTime && snapshot.state.unlockedPerks.includes(perk.id)) {
    return { ok: false, reason: 'Esta melhoria permanente já está ativa no seu Guardião.' };
  }
  if (snapshot.availableCredits < perk.cost) {
    const missing = perk.cost - snapshot.availableCredits;
    return {
      ok: false,
      reason: `Faltam ${missing} CP. Resolva questões ou vença erros na Revanche para desbloquear.`,
    };
  }

  const nextState: PersistedProgressionState = {
    ...snapshot.state,
    spentCredits: snapshot.state.spentCredits + perk.cost,
    unlockedPerks: snapshot.state.unlockedPerks.includes(perk.id)
      ? snapshot.state.unlockedPerks
      : [...snapshot.state.unlockedPerks, perk.id],
    streakShieldCount:
      perk.id === 'shield-48h'
        ? snapshot.state.streakShieldCount + 1
        : snapshot.state.streakShieldCount,
    extraEssayCredits:
      perk.id === 'extra-essay'
        ? snapshot.state.extraEssayCredits + 1
        : snapshot.state.extraEssayCredits,
    blitzSimuladosUnlocked:
      perk.id === 'blitz-simulado'
        ? snapshot.state.blitzSimuladosUnlocked + 1
        : snapshot.state.blitzSimuladosUnlocked,
    obsidianFrameEquipped:
      perk.id === 'obsidian-frame' ? true : snapshot.state.obsidianFrameEquipped,
    redemptionHistory: [
      { perkId: perk.id, cost: perk.cost, redeemedAt: new Date().toISOString() },
      ...snapshot.state.redemptionHistory.slice(0, 19),
    ],
  };

  return { ok: true, nextState, perk };
}
