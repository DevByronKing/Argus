/**
 * Motor puro da aba "Início" para alunos logados (spec: specs/PRD-home-inicio.md).
 * Sem dependências de React/DOM: recebe estado já hidratado e devolve o que renderizar.
 */
import type { Flashcard, MistakeEntry, StudentProfile, SubscriptionPlan, UserMetrics } from '@/lib/types';

export type HomeActionId = 'onboarding' | 'diagnostic' | 'flashcards' | 'mistakes' | 'practice';

export interface HomeNextAction {
  id: HomeActionId;
  /** Aba de destino em `ArgusApp`; `onboarding` abre o modal de anamnese. */
  tab: 'onboarding' | 'simulator' | 'flashcards' | 'mistakes';
  title: string;
  description: string;
  ctaLabel: string;
  estimatedMinutes: number;
}

export interface HomeQuickAction {
  tab: string;
  label: string;
  hint: string;
}

export interface HomeChecklistItem {
  id: 'account' | 'onboarding' | 'first_battery' | 'first_review' | 'first_revanche';
  label: string;
  done: boolean;
}

export interface HomeStat {
  id: 'accuracy' | 'answered' | 'streak' | 'hours';
  label: string;
  value: string;
}

export interface HomeSnapshotInput {
  profile: Partial<Pick<StudentProfile, 'name' | 'warName'>>;
  authName?: string;
  metrics: UserMetrics;
  flashcards: Flashcard[];
  mistakes: MistakeEntry[];
  onboardingCompleted: boolean;
  exam: { title: string; banca: string; daysRemaining: number } | null;
  plan: SubscriptionPlan;
}

export interface HomeSnapshot {
  greeting: string;
  displayName: string;
  examTitle: string | null;
  examBanca: string | null;
  daysRemaining: number | null;
  dueFlashcards: number;
  pendingMistakes: number;
  nextAction: HomeNextAction;
  quickActions: HomeQuickAction[];
  activation: HomeChecklistItem[];
  activationDone: number;
  activationPercent: number;
  isActivationNearDone: boolean;
  stats: HomeStat[];
  showUpgrade: boolean;
}

const PLACEHOLDER_NAMES = new Set(['concurseiro(a)', 'futuro servidor', 'aluno concurseiro', '']);
const MAX_QUICK_ACTIONS = 3;
const MAX_ESTIMATE_MINUTES = 30;

export function getGreeting(now: Date): string {
  const h = now.getHours();
  if (h >= 5 && h < 12) return 'Bom dia';
  if (h >= 12 && h < 18) return 'Boa tarde';
  return 'Boa noite';
}

/** YYYY-MM-DD no fuso local (evita o deslocamento de `toISOString`). */
export function toLocalISODate(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function isRealName(value?: string): value is string {
  return Boolean(value && !PLACEHOLDER_NAMES.has(value.trim().toLowerCase()));
}

function resolveDisplayName(input: HomeSnapshotInput): string {
  if (isRealName(input.profile.warName)) return input.profile.warName.trim();
  if (isRealName(input.profile.name)) return input.profile.name.trim();
  if (isRealName(input.authName)) return input.authName.trim().split(/\s+/)[0];
  return 'Concurseiro';
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function resolveNextAction(
  input: HomeSnapshotInput,
  dueFlashcards: number,
  pendingMistakes: number
): HomeNextAction {
  if (!input.onboardingCompleted) {
    return {
      id: 'onboarding',
      tab: 'onboarding',
      title: 'Conclua sua anamnese de estudos',
      description: 'Concurso, banca e matéria crítica calibram questões, ciclo e flashcards para você.',
      ctaLabel: 'Concluir anamnese',
      estimatedMinutes: 3,
    };
  }
  if (input.metrics.totalAnswered === 0) {
    return {
      id: 'diagnostic',
      tab: 'simulator',
      title: 'Faça sua bateria diagnóstica',
      description: '7 questões travadas na sua banca revelam seus pontos cegos antes de montar o plano.',
      ctaLabel: 'Começar diagnóstico',
      estimatedMinutes: 10,
    };
  }
  if (dueFlashcards > 0) {
    return {
      id: 'flashcards',
      tab: 'flashcards',
      title: `Revise ${plural(dueFlashcards, 'flashcard vencido', 'flashcards vencidos')}`,
      description: 'A revisão espaçada de hoje segura o conteúdo antes da curva do esquecimento.',
      ctaLabel: 'Revisar agora',
      estimatedMinutes: Math.min(MAX_ESTIMATE_MINUTES, Math.ceil(dueFlashcards * 0.5)),
    };
  }
  if (pendingMistakes > 0) {
    return {
      id: 'mistakes',
      tab: 'mistakes',
      title: `Refaça ${plural(pendingMistakes, 'erro pendente', 'erros pendentes')}`,
      description: 'O Modo Revanche transforma cada erro em acerto consolidado.',
      ctaLabel: 'Abrir Modo Revanche',
      estimatedMinutes: Math.min(MAX_ESTIMATE_MINUTES, pendingMistakes * 2),
    };
  }
  return {
    id: 'practice',
    tab: 'simulator',
    title: 'Tudo em dia. Hora de uma nova bateria',
    description: 'Revisões e erros zerados: avance com questões inéditas da sua banca.',
    ctaLabel: 'Resolver questões',
    estimatedMinutes: 15,
  };
}

function resolveQuickActions(
  nextTab: HomeNextAction['tab'],
  dueFlashcards: number,
  pendingMistakes: number
): HomeQuickAction[] {
  const pool: HomeQuickAction[] = [];
  if (dueFlashcards > 0) {
    pool.push({ tab: 'flashcards', label: 'Flashcards', hint: plural(dueFlashcards, 'vencido', 'vencidos') });
  }
  if (pendingMistakes > 0) {
    pool.push({ tab: 'mistakes', label: 'Caderno de erros', hint: plural(pendingMistakes, 'pendente', 'pendentes') });
  }
  pool.push(
    { tab: 'simulator', label: 'Questões', hint: 'Treino da banca' },
    { tab: 'cycle', label: 'Ciclo de estudos', hint: 'Agenda da semana' },
    { tab: 'edital', label: 'Meu edital', hint: 'Tópicos e pesos' }
  );
  return pool.filter((a) => a.tab !== nextTab).slice(0, MAX_QUICK_ACTIONS);
}

function formatHours(minutes: number): string {
  const hours = Math.round((Math.max(0, minutes) / 60) * 10) / 10;
  return `${String(hours).replace('.', ',')}h`;
}

export function buildHomeSnapshot(input: HomeSnapshotInput, now: Date = new Date()): HomeSnapshot {
  const today = toLocalISODate(now);
  const dueFlashcards = input.flashcards.filter((f) => f.nextReviewDate && f.nextReviewDate <= today).length;
  const pendingMistakes = input.mistakes.filter((m) => !m.isOvercome).length;

  const nextAction = resolveNextAction(input, dueFlashcards, pendingMistakes);

  const activation: HomeChecklistItem[] = [
    { id: 'account', label: 'Conta criada', done: true },
    { id: 'onboarding', label: 'Anamnese de estudos', done: input.onboardingCompleted },
    { id: 'first_battery', label: 'Primeira bateria de questões', done: input.metrics.totalAnswered > 0 },
    { id: 'first_review', label: 'Primeira revisão de flashcard', done: input.flashcards.some((f) => f.repetitions > 0) },
    { id: 'first_revanche', label: 'Primeiro erro superado', done: input.mistakes.some((m) => m.isOvercome) },
  ];
  const activationDone = activation.filter((i) => i.done).length;
  const activationPercent = Math.round((activationDone / activation.length) * 100);

  const daysRemaining = input.exam && input.exam.daysRemaining > 0 ? input.exam.daysRemaining : null;

  return {
    greeting: getGreeting(now),
    displayName: resolveDisplayName(input),
    examTitle: input.exam?.title || null,
    examBanca: input.exam?.banca || null,
    daysRemaining,
    dueFlashcards,
    pendingMistakes,
    nextAction,
    quickActions: resolveQuickActions(nextAction.tab, dueFlashcards, pendingMistakes),
    activation,
    activationDone,
    activationPercent,
    isActivationNearDone: activationPercent >= 75,
    stats: [
      { id: 'accuracy', label: 'Acurácia', value: `${input.metrics.globalAccuracy || 0}%` },
      { id: 'answered', label: 'Questões', value: (input.metrics.totalAnswered || 0).toLocaleString('pt-BR') },
      { id: 'streak', label: 'Dias seguidos', value: String(input.metrics.streakDays || 0) },
      { id: 'hours', label: 'Horas estudadas', value: formatHours(input.metrics.totalStudyMinutes || 0) },
    ],
    showUpgrade: input.plan === 'aspirante',
  };
}
