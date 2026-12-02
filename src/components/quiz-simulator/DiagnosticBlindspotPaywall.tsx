'use client';

import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Flame,
  Layers,
  Lock,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import { SubscriptionPlan } from '@/lib/types';
import { DiagnosticBlindspotSummary } from '@/lib/autoCognitivePipeline';

interface DiagnosticBlindspotPaywallProps {
  summary: DiagnosticBlindspotSummary;
  targetExamTitle?: string;
  onSelectPlan?: (plan: SubscriptionPlan) => void;
  onOpenPricing?: () => void;
  onGoHome?: () => void;
}

export const DiagnosticBlindspotPaywall: React.FC<DiagnosticBlindspotPaywallProps> = ({
  summary,
  targetExamTitle,
  onSelectPlan,
  onOpenPricing,
  onGoHome,
}) => {
  const triggerCheckout = (plan: SubscriptionPlan) => {
    if (onSelectPlan) {
      onSelectPlan(plan);
      return;
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('argus-open-pricing', {
          detail: { plan, tab: 'checkout' },
        })
      );
    }
  };

  const triggerAllPlans = () => {
    if (onOpenPricing) {
      onOpenPricing();
      return;
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('argus-open-pricing', {
          detail: { plan: 'pro', tab: 'plans' },
        })
      );
    }
  };

  const hasVulnerabilities = summary.autoMistakesReady > 0 || summary.autoFlashcardsReady > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fadeIn">
      <div className="relative overflow-hidden rounded-[2rem] bg-white/95 dark:bg-[#0b1022]/95 border-2 border-indigo-500/40 shadow-2xl shadow-indigo-500/15 p-6 sm:p-10 space-y-6">
        {/* Badge de Conclusão da Bateria Diagnóstica */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-700 dark:text-cyan-300 text-xs font-black uppercase tracking-wider">
            <BrainCircuit className="w-4 h-4" />
            <span>Raio-X dos Seus Pontos Cegos na Banca {summary.banca}</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
              ✓ Bateria {summary.totalAnswered}/{summary.totalAnswered} Auditada
            </span>
            {onGoHome && (
              <button
                type="button"
                onClick={onGoHome}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white underline px-2 py-1 cursor-pointer"
              >
                Início
              </button>
            )}
          </div>
        </div>

        {/* Headline Personalizada com os Dados Reais do Aluno */}
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {hasVulnerabilities
              ? `Detectamos ${summary.wrongCount} erro(s) e ${summary.luckyGuesses} palpite(s) na banca ${summary.banca} — sua blindagem já está pronta.`
              : `Excelente! Você acertou ${summary.correctCount}/${summary.totalAnswered} na banca ${summary.banca} sem cair nos distratores iniciais.`}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            {targetExamTitle ? (
              <>
                Alvo calibrado: <strong className="text-slate-900 dark:text-white">{targetExamTitle}</strong>.{' '}
              </>
            ) : null}
            {hasVulnerabilities ? (
              <>
                Sem nenhum clique manual, o Argus já preparou{' '}
                <strong className="text-rose-600 dark:text-rose-400">
                  {summary.autoMistakesReady} treino(s) no Modo Revanche
                </strong>{' '}
                e{' '}
                <strong className="text-indigo-600 dark:text-cyan-300">
                  {summary.autoFlashcardsReady} Flashcard(s) SM-2
                </strong>{' '}
                com os artigos exatos para você nunca repetir esses erros na prova.
              </>
            ) : (
              <>
                Agora libere baterias ilimitadas, simulados completos cronometrados e o ciclo adaptativo 80/20 para manter esse nível até o dia da prova.
              </>
            )}
          </p>
        </div>

        {/* 4 Indicadores Objetivos (Lei de Miller: 4 blocos) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10">
            <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 block">
              Aproveitamento {summary.banca}
            </span>
            <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
              {summary.accuracyPercent}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {summary.correctCount} de {summary.totalAnswered} acertos
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30">
            <span className="text-[11px] font-bold uppercase text-rose-700 dark:text-rose-300 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" /> Pegadinhas (Certeza Alta)
            </span>
            <span className="text-2xl font-black text-rose-700 dark:text-rose-300 mt-1 block">
              {summary.highConvictionTraps}
            </span>
            <span className="text-xs text-rose-600/90 dark:text-rose-300/80">
              Erros onde você tinha convicção
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30">
            <span className="text-[11px] font-bold uppercase text-amber-700 dark:text-amber-300 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Palpites &amp; Leitura
            </span>
            <span className="text-2xl font-black text-amber-700 dark:text-amber-300 mt-1 block">
              {summary.luckyGuesses + summary.rushedOrTheoreticalErrors}
            </span>
            <span className="text-xs text-amber-700/90 dark:text-amber-300/80">
              {summary.luckyGuesses} acerto(s) no chute + {summary.rushedOrTheoreticalErrors} dúvida(s)
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-500/30">
            <span className="text-[11px] font-bold uppercase text-indigo-700 dark:text-cyan-300 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" /> Blindagem Pronta
            </span>
            <span className="text-2xl font-black text-indigo-700 dark:text-cyan-300 mt-1 block">
              {summary.autoMistakesReady + summary.autoFlashcardsReady} itens
            </span>
            <span className="text-xs text-indigo-700/90 dark:text-cyan-300/80">
              {summary.autoMistakesReady} Revanches • {summary.autoFlashcardsReady} Cards SM-2
            </span>
          </div>
        </div>

        {/* Tópicos Vulneráveis Mapeados */}
        {summary.vulnerableTopics.length > 0 && (
          <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-rose-500" />
                Pontos Cegos Salvos Automaticamente na Sua Fila de Revanche:
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                <Lock className="w-3.5 h-3.5" /> Aguardando desbloqueio
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {summary.vulnerableTopics.map((topic) => (
                <span
                  key={topic}
                  className="px-3 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* O que destrava agora */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-slate-800 dark:text-slate-200">
            <RotateCcw className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              <strong>Modo Revanche Liberado:</strong> refaça seus {summary.autoMistakesReady || 'próximos'} erros até zerar cada pegadinha da {summary.banca}.
            </span>
          </div>
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-slate-800 dark:text-slate-200">
            <Sparkles className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <span>
              <strong>Flashcards SM-2 Automáticos:</strong> revise os {summary.autoFlashcardsReady || 'seus'} cartões criados sem digitar uma linha.
            </span>
          </div>
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-slate-800 dark:text-slate-200">
            <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>
              <strong>Argus Neural Engine:</strong> diagnósticos ilimitados com Google Gemini 4 Hydrogen / 3.8 Flash + Edital 80/20.
            </span>
          </div>
        </div>

        {/* CTAs Fitts >= 48px + Von Restorff */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
          <button
            type="button"
            onClick={triggerAllPlans}
            className="min-h-[52px] flex-1 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-xl shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99]"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Desbloquear Minha Revanche &amp; Planos (PRO / ELITE / BLACK)</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => triggerCheckout('lancamento')}
            className="min-h-[52px] px-6 py-3.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border-2 border-amber-500/50 text-amber-900 dark:text-amber-300 font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99]"
          >
            <Flame className="w-4 h-4 text-orange-500" />
            <span>Passe Até a Prova — R$ 97 Único</span>
          </button>
        </div>
      </div>
    </div>
  );
};
