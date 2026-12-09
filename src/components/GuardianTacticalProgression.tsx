'use client';

import React, { useMemo, useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  Lock,
  Shield,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import type { Flashcard, MistakeEntry, StudentProfile, UserMetrics } from '@/lib/types';
import { GUARDIAN_ANIMALS } from '@/lib/guardianAnimals';
import {
  computeGuardianProgression,
  loadProgressionState,
  redeemTacticalPerk,
  saveProgressionState,
  TACTICAL_PERKS,
  TACTICAL_RANKS,
  type PersistedProgressionState,
  type TacticalPerk,
} from '@/lib/guardianProgression';

interface GuardianTacticalProgressionProps {
  metrics: UserMetrics;
  mistakes?: MistakeEntry[];
  flashcards?: Flashcard[];
  studentProfile?: StudentProfile;
  onNavigateTab?: (tab: string) => void;
}

export const GuardianTacticalProgression: React.FC<GuardianTacticalProgressionProps> = ({
  metrics,
  mistakes = [],
  flashcards = [],
  studentProfile,
  onNavigateTab,
}) => {
  const [progressionState, setProgressionState] = useState<PersistedProgressionState>(() =>
    loadProgressionState()
  );
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'info';
    text: string;
  } | null>(null);

  useEffect(() => {
    setProgressionState(loadProgressionState());
  }, []);

  const guardian =
    GUARDIAN_ANIMALS.find((g) => g.id === studentProfile?.guardianAnimalId) || GUARDIAN_ANIMALS[0];

  const snapshot = useMemo(
    () =>
      computeGuardianProgression({
        metrics,
        mistakes,
        flashcards,
        state: progressionState,
      }),
    [metrics, mistakes, flashcards, progressionState]
  );

  const handleRedeem = (perk: TacticalPerk) => {
    const result = redeemTacticalPerk(snapshot, perk.id);
    if (!result.ok) {
      setFeedbackBanner({ type: 'info', text: result.reason });
      return;
    }

    saveProgressionState(result.nextState);
    setProgressionState(result.nextState);
    setFeedbackBanner({
      type: 'success',
      text: `${perk.title} ativado! (-${perk.cost} CP).`,
    });

    if (perk.actionTab && onNavigateTab) {
      setTimeout(() => {
        onNavigateTab(perk.actionTab!);
      }, 900);
    }
  };

  const getPerkIcon = (category: TacticalPerk['category']) => {
    switch (category) {
      case 'protecao':
        return <Shield className="w-4 h-4 text-emerald-500" />;
      case 'treino':
        return <Zap className="w-4 h-4 text-blue-500" />;
      case 'discursiva':
        return <Target className="w-4 h-4 text-indigo-500" />;
      case 'insignia':
        return <Crown className="w-4 h-4 text-amber-500" />;
    }
  };

  return (
    <section
      aria-label="Progressão Tática do Guardião"
      className={`rounded-3xl border p-4 sm:p-6 space-y-5 shadow-xl transition-all ${
        snapshot.state.obsidianFrameEquipped
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white border-amber-400/50 shadow-amber-500/10'
          : 'bg-white dark:bg-dark-card border-slate-200 dark:border-white/10 text-slate-900 dark:text-white'
      }`}
    >
      {/* Header: Patente + Saldo de Créditos de Precisão (CP) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`relative p-1 rounded-2xl bg-gradient-to-br ${snapshot.currentRank.ringGradient} shrink-0 shadow-lg`}
          >
            <img
              src={guardian.avatar3dUrl}
              alt={guardian.name}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover bg-slate-950"
            />
            <span className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-md bg-slate-950 text-amber-300 border border-amber-400/50 text-[10px] font-black">
              E{snapshot.currentRank.stage}
            </span>
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                  snapshot.state.obsidianFrameEquipped
                    ? 'bg-amber-400/20 text-amber-200 border-amber-400/40'
                    : snapshot.currentRank.badgeClass
                }`}
              >
                Estágio {snapshot.currentRank.stage}/3 • {snapshot.currentRank.title}
              </span>
              {snapshot.state.obsidianFrameEquipped && (
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                  Moldura Obsidian
                </span>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-black leading-tight truncate">
              Progressão Tática • {guardian.name}
            </h3>
            <p
              className={`text-xs leading-snug ${
                snapshot.state.obsidianFrameEquipped
                  ? 'text-slate-300'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {snapshot.currentRank.subtitle}
            </p>
          </div>
        </div>

        {/* Carteira de Créditos de Precisão (CP) */}
        <div
          className={`flex items-center justify-between md:justify-end gap-4 px-4 py-3 rounded-2xl border shrink-0 ${
            snapshot.state.obsidianFrameEquipped
              ? 'bg-white/5 border-white/15'
              : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10'
          }`}
        >
          <div>
            <span
              className={`text-[10px] font-bold uppercase tracking-wider block ${
                snapshot.state.obsidianFrameEquipped ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Créditos de Precisão
            </span>
            <div className="flex items-baseline gap-1.5">
              <Coins className="w-4 h-4 text-amber-500" />
              <span className="text-2xl font-black tabular-nums">{snapshot.availableCredits}</span>
              <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400">CP</span>
            </div>
          </div>
          <div className="text-right text-[11px] leading-tight">
            <span className="block font-bold text-emerald-600 dark:text-emerald-400">
              {snapshot.lifetimeCredits} CP totais
            </span>
            <span
              className={
                snapshot.state.obsidianFrameEquipped ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
              }
            >
              Escudos: {snapshot.state.streakShieldCount} • Redações+: {snapshot.state.extraEssayCredits}
            </span>
          </div>
        </div>
      </div>

      {/* Barra de Evolução Goal-Gradient (3 Estágios) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span>
            {snapshot.nextRank
              ? `Próxima patente: ${snapshot.nextRank.title} (${snapshot.nextRank.minCredits} CP)`
              : 'Patente Máxima Alcançada — Mestre da Posse'}
          </span>
          <span className="text-indigo-600 dark:text-cyan-400 tabular-nums">
            {snapshot.progressToNextPercent}%
          </span>
        </div>
        <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${snapshot.currentRank.ringGradient} transition-all duration-500`}
            style={{ width: `${Math.max(6, snapshot.progressToNextPercent)}%` }}
          />
        </div>
        <div className="grid grid-cols-3 gap-2 pt-1">
          {TACTICAL_RANKS.map((rank) => {
            const reached = snapshot.lifetimeCredits >= rank.minCredits;
            return (
              <div
                key={rank.id}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] flex items-center gap-1.5 ${
                  reached
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold'
                    : snapshot.state.obsidianFrameEquipped
                    ? 'bg-white/5 border-white/10 text-slate-400'
                    : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
                }`}
              >
                {reached ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                ) : (
                  <Lock className="w-3 h-3 shrink-0 opacity-60" />
                )}
                <span className="truncate">
                  {rank.stage}. {rank.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Como Ganhar CP + Insígnias */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
        <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <span className="font-black text-blue-700 dark:text-blue-300 block">+5 CP</span>
          <span className="opacity-80">Questão acertada ({snapshot.breakdown.fromCorrectAnswers} CP)</span>
        </div>
        <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
          <span className="font-black text-rose-700 dark:text-rose-300 block">+15 CP</span>
          <span className="opacity-80">Erro vencido na Revanche ({snapshot.breakdown.fromOvercomeMistakes} CP)</span>
        </div>
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <span className="font-black text-emerald-700 dark:text-emerald-300 block">+4 CP</span>
          <span className="opacity-80">Revisão SM-2 ({snapshot.breakdown.fromSrsReviews} CP)</span>
        </div>
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <span className="font-black text-amber-700 dark:text-amber-300 block">+10 CP</span>
          <span className="opacity-80">Dia de ofensiva ({snapshot.breakdown.fromStreakDays} CP)</span>
        </div>
      </div>

      {/* Insígnias de Domínio */}
      <div className="flex flex-wrap items-center gap-1.5">
        {snapshot.insignias.map((ins) => (
          <span
            key={ins.id}
            title={ins.requirement}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
              ins.unlocked
                ? 'bg-indigo-500/15 border-indigo-500/35 text-indigo-700 dark:text-cyan-300'
                : 'bg-slate-100/70 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400'
            }`}
          >
            <Award className="w-3 h-3 shrink-0" />
            <span>{ins.label}</span>
          </span>
        ))}
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border ${
            feedbackBanner.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-500/15 border-amber-500/30 text-amber-800 dark:text-amber-200'
          }`}
        >
          {feedbackBanner.type === 'success' ? (
            <Sparkles className="w-4 h-4 shrink-0" />
          ) : (
            <Flame className="w-4 h-4 shrink-0" />
          )}
          <span>{feedbackBanner.text}</span>
        </div>
      )}

      {/* Arsenal de Trocas Utilitárias (4 Cards — Lei de Miller + Alvos >= 48px Lei de Fitts) */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-black uppercase tracking-wider opacity-80">
          Trocar Créditos de Precisão por Benefícios Reais de Estudo
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TACTICAL_PERKS.map((perk) => {
            const isPermanentUnlocked =
              perk.oneTime && snapshot.state.unlockedPerks.includes(perk.id);
            const canAfford = snapshot.availableCredits >= perk.cost;

            return (
              <div
                key={perk.id}
                className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 ${
                  snapshot.state.obsidianFrameEquipped
                    ? 'bg-white/5 border-white/10'
                    : 'bg-slate-50/80 dark:bg-white/5 border-slate-200 dark:border-white/10'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-black">
                      {getPerkIcon(perk.category)}
                      <span>{perk.title}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-black shrink-0">
                      {perk.cost} CP
                    </span>
                  </div>
                  <p
                    className={`text-[11px] leading-relaxed ${
                      snapshot.state.obsidianFrameEquipped
                        ? 'text-slate-300'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {perk.description}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isPermanentUnlocked}
                  onClick={() => handleRedeem(perk)}
                  className={`w-full min-h-[48px] px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    isPermanentUnlocked
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-default'
                      : canAfford
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-md shadow-indigo-600/20 active:scale-[0.98]'
                      : 'bg-slate-200/80 dark:bg-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/15'
                  }`}
                >
                  {isPermanentUnlocked ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Ativado no Guardião</span>
                    </>
                  ) : canAfford ? (
                    <>
                      <Coins className="w-4 h-4" />
                      <span>Resgatar por {perk.cost} CP</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Faltam {perk.cost - snapshot.availableCredits} CP</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
