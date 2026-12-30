'use client';

import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock3,
  Crown,
  Flame,
  Layers,
  RotateCcw,
  ScrollText,
  Target,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { buildHomeSnapshot, HomeSnapshotInput, HomeStat } from '@/lib/homeDashboard';
import { analytics } from '@/lib/analytics';

export interface HomeTodayPanelProps extends HomeSnapshotInput {
  onNavigateTab: (tab: string) => void;
  onOpenOnboarding: () => void;
  onOpenPricing: () => void;
}

const QUICK_ACTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  flashcards: Layers,
  mistakes: RotateCcw,
  simulator: Target,
  cycle: CalendarClock,
  edital: ScrollText,
};

const STAT_ICONS: Record<HomeStat['id'], React.ComponentType<{ className?: string }>> = {
  accuracy: Target,
  answered: BookOpenCheck,
  streak: Flame,
  hours: Clock3,
};

const cardClass =
  'rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-md)]';

export const HomeTodayPanel: React.FC<HomeTodayPanelProps> = ({
  onNavigateTab,
  onOpenOnboarding,
  onOpenPricing,
  ...input
}) => {
  const snap = useMemo(
    () => buildHomeSnapshot(input),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [input.profile, input.authName, input.metrics, input.flashcards, input.mistakes, input.onboardingCompleted, input.exam, input.plan]
  );

  const handlePrimary = () => {
    analytics.track('cta_clicked', { location: 'home_today_primary', cta_label: snap.nextAction.ctaLabel });
    if (snap.nextAction.tab === 'onboarding') onOpenOnboarding();
    else onNavigateTab(snap.nextAction.tab);
  };

  return (
    <section
      aria-labelledby="home-today-title"
      className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-12 font-sans"
    >
      {/* Ambient depth (sem grid/partículas) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-10 h-72 -z-10 bg-[radial-gradient(60%_100%_at_20%_0%,rgba(79,70,229,0.10),transparent_70%)] dark:bg-[radial-gradient(60%_100%_at_20%_0%,rgba(79,70,229,0.18),transparent_70%)]" />

      {/* Cabeçalho: saudação + concurso alvo + contagem regressiva */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 sm:mb-8">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{snap.greeting},</p>
          <h1
            id="home-today-title"
            className="text-2xl sm:text-3xl font-black tracking-[-0.02em] text-slate-900 dark:text-slate-50 truncate"
          >
            {snap.displayName}
          </h1>
          {snap.examTitle && (
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 min-w-0">
              <Target className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span className="truncate font-medium">{snap.examTitle}</span>
              {snap.examBanca && (
                <span className="shrink-0 text-slate-400 dark:text-slate-500">· {snap.examBanca}</span>
              )}
            </p>
          )}
        </div>

        {snap.daysRemaining !== null && (
          <div className="inline-flex items-center gap-3 self-start sm:self-auto rounded-xl bg-slate-900 dark:bg-slate-800 text-white px-4 py-2.5 shadow-sm">
            <CalendarClock className="w-5 h-5 text-emerald-300 shrink-0" aria-hidden="true" />
            <div className="leading-tight">
              <p className="text-lg font-black tabular-nums tracking-tight">{snap.daysRemaining}</p>
              <p className="text-[11px] font-semibold text-slate-300">
                {snap.daysRemaining === 1 ? 'dia para a prova' : 'dias para a prova'}
              </p>
            </div>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Próxima ação — único CTA primário da tela (Von Restorff + Fitts) */}
        <article className={`${cardClass} lg:col-span-2 p-6 sm:p-7 flex flex-col`} aria-labelledby="home-next-action">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-indigo-600 dark:text-indigo-400">
              Próxima ação
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Clock3 className="w-3.5 h-3.5" aria-hidden="true" />~{snap.nextAction.estimatedMinutes} min
            </span>
          </div>

          <h2 id="home-next-action" className="mt-3 text-xl sm:text-2xl font-black tracking-[-0.015em] text-slate-900 dark:text-slate-50">
            {snap.nextAction.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
            {snap.nextAction.description}
          </p>

          <div className="mt-6">
            <Button
              id="home-primary-cta"
              size="lg"
              onClick={handlePrimary}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="w-full sm:w-auto min-h-[48px]"
            >
              {snap.nextAction.ctaLabel}
            </Button>
          </div>

          {/* Atalhos secundários: no máximo 3 (Hick) */}
          {snap.quickActions.length > 0 && (
            <div className="mt-7 pt-5 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">Atalhos</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {snap.quickActions.map((action) => {
                  const Icon = QUICK_ACTION_ICONS[action.tab] || ChevronRight;
                  return (
                    <button
                      key={action.tab}
                      id={`home-quick-${action.tab}`}
                      type="button"
                      onClick={() => onNavigateTab(action.tab)}
                      className="group flex items-center gap-3 min-h-[52px] px-3.5 py-2.5 rounded-xl text-left bg-[var(--surface-elevated)] hover:brightness-95 dark:hover:brightness-110 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
                    >
                      <Icon className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{action.label}</span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">{action.hint}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 shrink-0 text-slate-300 dark:text-slate-600 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </article>

        {/* Jornada de ativação — Zeigarnik + Goal-Gradient */}
        <aside className={`${cardClass} p-6`} aria-labelledby="home-activation-title">
          <div className="flex items-center justify-between gap-2">
            <h2 id="home-activation-title" className="text-sm font-black text-slate-900 dark:text-slate-50">
              Jornada de ativação
            </h2>
            <span className="text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
              {snap.activationDone}/{snap.activation.length}
            </span>
          </div>
          <ProgressBar
            value={snap.activationPercent}
            showPercentage={false}
            size="sm"
            variant="gradient"
            isAnimated={false}
            showCompleteMessage={false}
            label={undefined}
            className="mt-3"
          />
          <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400" aria-live="polite">
            {snap.activationPercent >= 100
              ? 'Ativação completa. Agora é constância.'
              : snap.isActivationNearDone
              ? 'Falta só um passo para destravar seu ritmo.'
              : `${snap.activationPercent}% concluído`}
          </p>

          <ul className="mt-4 space-y-2.5">
            {snap.activation.map((item) => (
              <li key={item.id} className="flex items-center gap-2.5 text-sm">
                {item.done ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Circle className="w-4 h-4 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden="true" />
                )}
                <span
                  className={
                    item.done
                      ? 'text-slate-400 dark:text-slate-500 line-through decoration-slate-300 dark:decoration-slate-600'
                      : 'font-semibold text-slate-800 dark:text-slate-100'
                  }
                >
                  {item.label}
                </span>
                <span className="sr-only">{item.done ? '(concluído)' : '(pendente)'}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Desempenho — 4 métricas agrupadas (Miller) */}
        <article className={`${cardClass} lg:col-span-3 p-6`} aria-labelledby="home-stats-title">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 id="home-stats-title" className="text-sm font-black text-slate-900 dark:text-slate-50">
              Seu desempenho
            </h2>
            <Button
              id="home-open-dashboard"
              variant="ghost"
              size="sm"
              onClick={() => onNavigateTab('dashboard')}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
            >
              Painel completo
            </Button>
          </div>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-y-5 sm:divide-x divide-slate-100 dark:divide-slate-800">
            {snap.stats.map((stat) => {
              const Icon = STAT_ICONS[stat.id];
              return (
                <div key={stat.id} className="sm:px-5 first:sm:pl-0">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    {stat.label}
                  </dt>
                  <dd className="mt-1 text-2xl font-black tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
                    {stat.value}
                  </dd>
                </div>
              );
            })}
          </dl>
        </article>

        {snap.showUpgrade && (
          <div className="lg:col-span-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl px-6 py-5 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
            <div className="flex items-start gap-3">
              <Crown className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Você está no plano gratuito</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Desbloqueie banco completo, correção de discursivas e diagnóstico ilimitado.
                </p>
              </div>
            </div>
            <Button id="home-upgrade" variant="secondary" onClick={onOpenPricing} className="min-h-[44px] shrink-0">
              Ver planos
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};
