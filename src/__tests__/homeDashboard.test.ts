import { describe, it, expect } from 'vitest';
import { buildHomeSnapshot, getGreeting, toLocalISODate, HomeSnapshotInput } from '@/lib/homeDashboard';
import type { Flashcard, MistakeEntry, UserMetrics } from '@/lib/types';

const ZERO_METRICS: UserMetrics = {
  totalAnswered: 0,
  totalCorrect: 0,
  globalAccuracy: 0,
  streakDays: 0,
  totalStudyMinutes: 0,
  estimatedCutoffScore: 78.5,
  probabilityOfPassing: 0,
  errorDistribution: { pegadinha_banca: 0, lacuna_teorica: 0, leitura_apressada: 0, curva_esquecimento: 0 },
  bancaAlignment: [],
};

const NOW = new Date(2027, 2, 10, 9, 30); // 10/03/2027 09:30 local

const card = (id: string, nextReviewDate: string, repetitions = 0): Flashcard => ({
  id,
  subjectName: 'Direito Administrativo',
  topicName: 'Atos',
  front: 'f',
  back: 'b',
  nextReviewDate,
  intervalDays: 1,
  repetitions,
  easeFactor: 2.5,
});

const mistake = (id: string, isOvercome = false): MistakeEntry =>
  ({ id, isOvercome, revancheAttemptsCount: 0 } as unknown as MistakeEntry);

const base = (over: Partial<HomeSnapshotInput> = {}): HomeSnapshotInput => ({
  profile: { name: 'Concurseiro(a)', warName: 'Futuro Servidor' },
  authName: 'Maria Souza',
  metrics: ZERO_METRICS,
  flashcards: [],
  mistakes: [],
  onboardingCompleted: true,
  exam: { title: 'PF Agente', banca: 'Cebraspe', daysRemaining: 42 },
  plan: 'aspirante',
  ...over,
});

describe('homeDashboard — saudação e identidade (AC-1, AC-2)', () => {
  it('saúda por período do dia', () => {
    expect(getGreeting(new Date(2027, 0, 1, 5))).toBe('Bom dia');
    expect(getGreeting(new Date(2027, 0, 1, 11, 59))).toBe('Bom dia');
    expect(getGreeting(new Date(2027, 0, 1, 12))).toBe('Boa tarde');
    expect(getGreeting(new Date(2027, 0, 1, 18))).toBe('Boa noite');
    expect(getGreeting(new Date(2027, 0, 1, 3))).toBe('Boa noite');
  });

  it('prioriza warName real, depois nome real, depois primeiro nome da conta', () => {
    expect(buildHomeSnapshot(base({ profile: { warName: 'Lobo Solitário', name: 'Ana' } }), NOW).displayName).toBe('Lobo Solitário');
    expect(buildHomeSnapshot(base({ profile: { name: 'Ana Lima', warName: 'Futuro Servidor' } }), NOW).displayName).toBe('Ana Lima');
    expect(buildHomeSnapshot(base(), NOW).displayName).toBe('Maria');
    expect(buildHomeSnapshot(base({ authName: undefined }), NOW).displayName).toBe('Concurseiro');
  });
});

describe('homeDashboard — contadores (AC-3, AC-8)', () => {
  it('conta flashcards vencidos até hoje e erros não superados', () => {
    const snap = buildHomeSnapshot(
      base({
        flashcards: [card('a', '2027-03-09'), card('b', '2027-03-10'), card('c', '2027-03-11')],
        mistakes: [mistake('1'), mistake('2', true), mistake('3')],
      }),
      NOW
    );
    expect(snap.dueFlashcards).toBe(2);
    expect(snap.pendingMistakes).toBe(2);
  });

  it('oculta contagem regressiva quando a prova já passou ou não tem data', () => {
    expect(buildHomeSnapshot(base(), NOW).daysRemaining).toBe(42);
    expect(buildHomeSnapshot(base({ exam: { title: 'X', banca: 'FGV', daysRemaining: 0 } }), NOW).daysRemaining).toBeNull();
    expect(buildHomeSnapshot(base({ exam: null }), NOW).daysRemaining).toBeNull();
  });

  it('formata data local sem deslocamento UTC', () => {
    expect(toLocalISODate(new Date(2027, 2, 10, 23, 59))).toBe('2027-03-10');
  });
});

describe('homeDashboard — próxima ação única (AC-4)', () => {
  it('anamnese pendente vence tudo', () => {
    const snap = buildHomeSnapshot(base({ onboardingCompleted: false, flashcards: [card('a', '2027-01-01')] }), NOW);
    expect(snap.nextAction.id).toBe('onboarding');
  });

  it('conta sem questões → bateria diagnóstica', () => {
    expect(buildHomeSnapshot(base(), NOW).nextAction.id).toBe('diagnostic');
    expect(buildHomeSnapshot(base(), NOW).nextAction.tab).toBe('simulator');
  });

  it('flashcards vencidos antes de erros pendentes', () => {
    const snap = buildHomeSnapshot(
      base({
        metrics: { ...ZERO_METRICS, totalAnswered: 10, totalCorrect: 7, globalAccuracy: 70 },
        flashcards: Array.from({ length: 12 }, (_, i) => card(`c${i}`, '2027-03-01')),
        mistakes: [mistake('1')],
      }),
      NOW
    );
    expect(snap.nextAction.id).toBe('flashcards');
    expect(snap.nextAction.title).toContain('12');
    expect(snap.nextAction.estimatedMinutes).toBe(6);
  });

  it('erros pendentes quando não há revisão', () => {
    const snap = buildHomeSnapshot(
      base({ metrics: { ...ZERO_METRICS, totalAnswered: 5 }, mistakes: [mistake('1'), mistake('2')] }),
      NOW
    );
    expect(snap.nextAction.id).toBe('mistakes');
    expect(snap.nextAction.estimatedMinutes).toBe(4);
  });

  it('tudo em dia → nova bateria', () => {
    const snap = buildHomeSnapshot(base({ metrics: { ...ZERO_METRICS, totalAnswered: 5 } }), NOW);
    expect(snap.nextAction.id).toBe('practice');
  });
});

describe('homeDashboard — checklist, ações rápidas e métricas (AC-5, AC-6, AC-7)', () => {
  it('checklist com 5 itens e primeiro pré-marcado', () => {
    const snap = buildHomeSnapshot(base({ onboardingCompleted: false }), NOW);
    expect(snap.activation).toHaveLength(5);
    expect(snap.activation[0].done).toBe(true);
    expect(snap.activationPercent).toBe(20);
    expect(snap.isActivationNearDone).toBe(false);
  });

  it('marca reta final a partir de 75%', () => {
    const snap = buildHomeSnapshot(
      base({
        metrics: { ...ZERO_METRICS, totalAnswered: 3 },
        flashcards: [card('a', '2027-04-01', 1)],
      }),
      NOW
    );
    expect(snap.activationPercent).toBe(80);
    expect(snap.isActivationNearDone).toBe(true);
  });

  it('no máximo 3 ações rápidas, sem repetir a próxima ação', () => {
    const snap = buildHomeSnapshot(
      base({
        metrics: { ...ZERO_METRICS, totalAnswered: 5 },
        flashcards: [card('a', '2027-03-01')],
        mistakes: [mistake('1')],
      }),
      NOW
    );
    expect(snap.quickActions.length).toBeLessThanOrEqual(3);
    expect(snap.quickActions.map((a) => a.tab)).not.toContain(snap.nextAction.tab);
  });

  it('exatamente 4 métricas, zeradas para conta nova', () => {
    const snap = buildHomeSnapshot(base(), NOW);
    expect(snap.stats).toHaveLength(4);
    expect(snap.stats.map((s) => s.value)).toEqual(['0%', '0', '0', '0h']);
  });

  it('formata horas estudadas', () => {
    const snap = buildHomeSnapshot(base({ metrics: { ...ZERO_METRICS, totalStudyMinutes: 150 } }), NOW);
    expect(snap.stats.find((s) => s.id === 'hours')?.value).toBe('2,5h');
  });

  it('sinaliza upgrade apenas no plano gratuito', () => {
    expect(buildHomeSnapshot(base(), NOW).showUpgrade).toBe(true);
    expect(buildHomeSnapshot(base({ plan: 'pro' }), NOW).showUpgrade).toBe(false);
  });
});
