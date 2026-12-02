'use client';

import React from 'react';
import {
  Shield,
  CheckCircle2,
  Flame,
  Sparkles,
  ArrowRight,
  CreditCard,
  Loader2,
} from 'lucide-react';
import { GuardianAnimal, GuardianAnimalId, SubscriptionPlan } from '@/lib/types';
import { BrandLogo } from '@/components/BrandLogo';
import {
  GUARDIAN_ACCENT_HEX,
  GuardianCinematicStage,
  GuardianThumbDock,
} from '@/components/GuardianCinematicStage';
import { Button, Badge, ProgressBar } from '@/components/ui';

interface OnboardingGuardianStepProps {
  selectedGuardian: GuardianAnimal;
  selectedGuardianId: GuardianAnimalId | null;
  recommendedGuardianId: GuardianAnimalId | null;
  weakSubject: string;
  detectedBanca?: string;
  onSelectGuardian: (id: GuardianAnimalId) => void;
}

export const OnboardingGuardianStep: React.FC<OnboardingGuardianStepProps> = ({
  selectedGuardian,
  recommendedGuardianId,
  detectedBanca,
  onSelectGuardian,
}) => {
  const effectiveRecommendedId = recommendedGuardianId || selectedGuardian.id;
  const isCurrentRecommended = recommendedGuardianId === selectedGuardian.id;
  const targetBanca = detectedBanca || 'Sua Banca';

  return (
    <div className="space-y-4 pt-1 animate-fadeIn">
      <div className="text-center max-w-2xl mx-auto">
        <Badge variant="accent" hasDot icon={<Shield className="w-3.5 h-3.5" />} className="mb-2">
          ARQUÉTIPO DE COMBATE • SEU MENTOR ANIMAL
        </Badge>
        <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight text-[var(--text-primary)]">
          Guardião Cognitivo
        </h3>
        <p className="text-xs sm:text-sm mt-1 leading-relaxed text-[var(--text-secondary)]">
          Toque na barra inferior para alternar os guardiões instantaneamente contra a banca {targetBanca}:
        </p>
      </div>

      {/* Palco Cinematográfico Obsidian (paridade idêntica ao Mobile) */}
      <div
        className="preserve-dark max-w-xl mx-auto rounded-[28px] bg-[#080C14] border border-white/15 p-4 sm:p-5 shadow-2xl space-y-4"
        style={{ backgroundColor: '#080C14', color: '#FFFFFF' }}
      >
        <GuardianCinematicStage
          guardian={selectedGuardian}
          isRecommended={isCurrentRecommended}
          targetBanca={targetBanca}
        />

        <GuardianThumbDock
          selectedId={selectedGuardian.id}
          recommendedId={effectiveRecommendedId}
          onSelect={onSelectGuardian}
        />
      </div>
    </div>
  );
};

interface OnboardingVerdictStepProps {
  isCompiling: boolean;
  compilationProgress: number;
  tacticalLogs: string[];
  isDark: boolean;
  warName: string;
  selectedGuardian: GuardianAnimal;
  targetExamTitle: string;
  detectedBanca: string;
  dailyHoursGoal: number;
  weakSubject: string;
  projectedQuestionsPerDay: number;
  projectedFlashcardsPerDay: number;
  selectedPainSolution: string;
  onFinalSubmit: (
    destinationTab?: 'cycle' | 'simulator' | 'pricing' | 'checkout',
    ctaChosen?: 'pro' | 'lancamento' | 'elite' | 'black' | 'close',
    selectedPlan?: SubscriptionPlan
  ) => void;
}

const COMPILATION_STAGES = [
  { threshold: 20, label: 'Mapeando padrões e pegadinhas da banca examinadora' },
  { threshold: 50, label: 'Construindo matriz de prioridades 80/20 do seu edital' },
  { threshold: 78, label: 'Calibrando Repetição Espaçada SM-2 e bônus do Guardião' },
  { threshold: 95, label: 'Emitindo seu Passaporte Oficial de Aprovação Argus' },
];

export const OnboardingVerdictStep: React.FC<OnboardingVerdictStepProps> = ({
  isCompiling,
  compilationProgress,
  tacticalLogs,
  warName,
  selectedGuardian,
  targetExamTitle,
  detectedBanca,
  dailyHoursGoal,
  weakSubject,
  projectedQuestionsPerDay,
  projectedFlashcardsPerDay,
  selectedPainSolution,
  onFinalSubmit,
}) => {
  const latestLog = tacticalLogs[tacticalLogs.length - 1] || 'Calibrando plano tático personalizado...';

  return (
    <div className="space-y-4 animate-fadeIn">
      {isCompiling ? (
        <div className="max-w-lg mx-auto py-4 sm:py-6 text-center space-y-5">
          {/* Emblema Central Padronizado Argus */}
          <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-blue-500/20 border-t-blue-600 animate-spin" />
            <div className="relative w-22 h-22 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] shadow-lg flex items-center justify-center p-2">
              <BrandLogo size={64} showGlow />
            </div>
            <img
              src={selectedGuardian.avatar3dUrl}
              alt={selectedGuardian.name}
              className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full object-cover border-2 border-[var(--surface-card)] shadow-md"
            />
          </div>

          <div className="space-y-1">
            <Badge variant="brand" size="sm">
              MOTOR PSICOMÉTRICO ARGUS • {compilationProgress}%
            </Badge>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-primary)]">
              Preparando Seu Passaporte de Aprovação
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Personalizando sua estratégia para <strong>{detectedBanca}</strong> ({dailyHoursGoal}h/dia)
            </p>
          </div>

          <div className="max-w-md mx-auto">
            <ProgressBar
              value={compilationProgress}
              size="md"
              variant="gradient"
              showPercentage={false}
              showCompleteMessage={false}
            />
          </div>

          {/* Checklist Visual Limpo no Padrão do Design System */}
          <div className="grid grid-cols-1 gap-2 text-left max-w-md mx-auto">
            {COMPILATION_STAGES.map((stage, idx) => {
              const isDone = compilationProgress >= stage.threshold;
              const isActive =
                !isDone &&
                (idx === 0 || compilationProgress >= COMPILATION_STAGES[idx - 1].threshold);
              return (
                <div
                  key={stage.label}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border transition-all duration-300 ${
                    isDone
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-[var(--text-primary)]'
                      : isActive
                      ? 'bg-[var(--brand-primary-subtle)] border-[var(--brand-primary)]/40 text-[var(--text-primary)]'
                      : 'bg-[var(--surface-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-70'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : isActive ? (
                    <Loader2 className="w-4 h-4 text-[var(--brand-primary)] animate-spin shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-[var(--border-strong)] shrink-0" />
                  )}
                  <span className="text-xs font-semibold leading-snug">{stage.label}</span>
                </div>
              );
            })}
          </div>

          <div role="log" aria-live="polite" className="sr-only">
            {latestLog}
          </div>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto space-y-4 animate-fadeIn">
          <div className="text-center space-y-1">
            <Badge variant="success" hasDot icon={<CheckCircle2 className="w-3.5 h-3.5" />}>
              PLANO TÁTICO CERTIFICADO
            </Badge>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-primary)]">
              Seu Plano de Guerra Está Pronto, {warName.trim() || 'Futuro(a) Servidor(a)'}!
            </h3>
          </div>

          {/* Credencial Oficial — Palco Cinematográfico Obsidian */}
          <div
            className="preserve-dark relative rounded-[28px] p-5 sm:p-6 border border-white/15 shadow-2xl overflow-hidden bg-[#080C14]"
            style={{ backgroundColor: '#080C14', color: '#ffffff' }}
          >
            <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative flex items-center justify-center w-[108px] h-[108px] shrink-0">
                  <svg
                    width="136"
                    height="136"
                    viewBox="0 0 136 136"
                    className="absolute pointer-events-none select-none"
                    aria-hidden="true"
                  >
                    <defs>
                      <radialGradient id="verdictGuardianHalo" cx="50%" cy="50%" r="50%">
                        <stop
                          offset="0%"
                          stopColor={GUARDIAN_ACCENT_HEX[selectedGuardian.id] || '#60A5FA'}
                          stopOpacity="0.45"
                        />
                        <stop offset="100%" stopColor="#080C14" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <rect x="0" y="0" width="136" height="136" fill="url(#verdictGuardianHalo)" />
                    <circle
                      cx="68"
                      cy="68"
                      r="54"
                      fill="none"
                      stroke={GUARDIAN_ACCENT_HEX[selectedGuardian.id] || '#60A5FA'}
                      strokeOpacity="0.45"
                      strokeWidth="1.4"
                      strokeDasharray="5 5"
                    />
                  </svg>
                  <div
                    className="relative w-[92px] h-[92px] rounded-full overflow-hidden border-2"
                    style={{
                      backgroundColor: '#080C14',
                      borderColor: GUARDIAN_ACCENT_HEX[selectedGuardian.id] || '#60A5FA',
                      boxShadow: `0 6px 20px ${(GUARDIAN_ACCENT_HEX[selectedGuardian.id] || '#60A5FA')}66`,
                    }}
                  >
                    <img
                      src={selectedGuardian.avatar3dUrl || `/images/avatars/${selectedGuardian.id}.webp`}
                      alt={selectedGuardian.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="space-y-1 text-center sm:text-left">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-wider inline-block border"
                    style={{
                      backgroundColor: 'rgba(251, 191, 36, 0.16)',
                      borderColor: 'rgba(251, 191, 36, 0.45)',
                      color: '#fcd34d',
                    }}
                  >
                    ★ CREDENCIAL OFICIAL
                  </span>
                  <h4
                    className="text-xl sm:text-2xl font-black tracking-tight break-words"
                    style={{ color: '#ffffff' }}
                  >
                    {selectedGuardian.emoji} {warName.trim() || 'Concurseiro(a)'}
                  </h4>
                  <p
                    className="text-xs font-semibold"
                    style={{ color: GUARDIAN_ACCENT_HEX[selectedGuardian.id] || '#a5b4fc' }}
                  >
                    {selectedGuardian.name} • {selectedGuardian.archetype}
                  </p>
                </div>
              </div>

              <div className="text-center sm:text-right font-mono text-[10px] shrink-0">
                <div
                  className="px-3 py-1.5 rounded-[var(--radius-md)] border"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    borderColor: 'rgba(255, 255, 255, 0.16)',
                  }}
                >
                  <span className="font-bold block" style={{ color: '#67e8f9' }}>
                    ARGUS-2026-CERTIFIED
                  </span>
                  <span className="text-[9px] block" style={{ color: '#94a3b8' }}>
                    PADRÃO SHA-256
                  </span>
                </div>
              </div>
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 mt-4 border-t text-left"
              style={{ borderColor: 'rgba(255, 255, 255, 0.14)' }}
            >
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-mono block" style={{ color: '#94a3b8' }}>
                  Edital Alvo
                </span>
                <span
                  className="text-xs font-bold leading-snug break-words block mt-0.5"
                  style={{ color: '#f8fafc' }}
                  title={targetExamTitle}
                >
                  {targetExamTitle}
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-mono block" style={{ color: '#94a3b8' }}>
                  Banca
                </span>
                <span className="text-xs font-black block leading-snug break-words mt-0.5" style={{ color: '#38bdf8' }}>
                  {detectedBanca}
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-mono block" style={{ color: '#94a3b8' }}>
                  Meta Diária
                </span>
                <span className="text-xs font-black block mt-0.5" style={{ color: '#34d399' }}>
                  {dailyHoursGoal}h líquidas/dia
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-mono block" style={{ color: '#94a3b8' }}>
                  Alvo de Ataque
                </span>
                <span
                  className="text-xs font-black leading-snug break-words block mt-0.5"
                  style={{ color: '#fbbf24' }}
                  title={weakSubject}
                >
                  {weakSubject}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-[var(--radius-md)] bg-[var(--brand-primary)] flex items-center justify-center text-[var(--text-on-brand)]">
                <Flame className="w-3.5 h-3.5" />
              </div>
              <p className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)]">
                Plano Tático das Primeiras 24 Horas
              </p>
            </div>

            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-start gap-2.5 p-2.5 rounded-[var(--radius-md)] bg-[var(--surface-card)] border border-[var(--border-subtle)]">
                <div className="w-5 h-5 rounded-[var(--radius-xs)] bg-[var(--brand-primary)] flex items-center justify-center shrink-0 text-[var(--text-on-brand)] font-mono font-black text-[10px]">
                  1
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Ataque ({dailyHoursGoal}h):</strong>{' '}
                  {projectedQuestionsPerDay} Questões de {weakSubject} filtradas na banca {detectedBanca}.
                </p>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-[var(--radius-md)] bg-[var(--surface-card)] border border-[var(--border-subtle)]">
                <div className="w-5 h-5 rounded-[var(--radius-xs)] bg-[var(--brand-primary)] flex items-center justify-center shrink-0 text-[var(--text-on-brand)] font-mono font-black text-[10px]">
                  2
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Vacina Mnemônica:</strong>{' '}
                  {projectedFlashcardsPerDay} Flashcards com Repetição Espaçada SM-2.
                </p>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-[var(--radius-md)] bg-[var(--surface-card)] border border-[var(--border-subtle)]">
                <div className="w-5 h-5 rounded-[var(--radius-xs)] bg-[var(--brand-accent)] flex items-center justify-center shrink-0 text-white font-mono font-black text-[10px]">
                  3
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Sua Dor Principal:</strong>{' '}
                  {selectedPainSolution}
                </p>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-[var(--radius-md)] bg-[var(--surface-card)] border border-[var(--border-subtle)]">
                <div className="w-5 h-5 rounded-[var(--radius-xs)] bg-[var(--status-success)] flex items-center justify-center shrink-0 text-white font-mono font-black text-[10px]">
                  4
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Meta:</strong> Elevação de +15.4% de Precisão em {weakSubject} na primeira semana.
                </p>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[var(--brand-primary-subtle)] border border-[var(--brand-primary)]/25 text-left space-y-1">
            <p className="text-xs font-black text-[var(--text-primary)]">
              &quot;Gostaria de salvar este ponto cego no seu Caderno de Erros com Repetição Espaçada e garantir que não errará na prova?&quot;
            </p>
            <p className="text-[11px] text-[var(--text-secondary)] leading-snug">
              Sua anamnese mapeou o ponto vulnerável em <strong>{weakSubject}</strong> contra a banca <strong>{detectedBanca}</strong>. O algoritmo SM-2 agenda sua primeira blindagem.
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <Button
              variant="primary"
              size="lg"
              onClick={() => onFinalSubmit('simulator')}
              leftIcon={<Sparkles className="w-4 h-4 text-amber-300" />}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="w-full uppercase tracking-wider"
            >
              Iniciar Bateria Diagnóstica ({detectedBanca} • 7 Questões)
            </Button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Button
                variant="secondary"
                size="md"
                onClick={() => onFinalSubmit('pricing', 'pro', 'pro')}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                className="w-full text-xs uppercase tracking-wider"
              >
                Ver Planos (PRO / ELITE / BLACK)
              </Button>

              <Button
                variant="secondary"
                size="md"
                onClick={() => onFinalSubmit('checkout', 'lancamento', 'lancamento')}
                leftIcon={<CreditCard className="w-3.5 h-3.5 text-[var(--brand-accent)]" />}
                className="w-full text-xs uppercase tracking-wider"
              >
                Passe Até a Prova — R$ 97
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
