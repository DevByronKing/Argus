'use client';

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Flame, 
  Target, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  BrainCircuit, 
  Layers, 
  Sparkles, 
  BookOpen, 
  ChevronRight, 
  RotateCcw,
  Zap,
  Award,
  Calendar,
  Trophy,
  FileText,
  ChevronDown,
  ChevronUp,
  ShieldCheck
} from 'lucide-react';
import { UserMetrics, ExamNotice, Flashcard, MistakeEntry, StudentProfile, SubscriptionPlan } from '@/lib/types';
import { HardPaywallGate } from './HardPaywallGate';
import { GUARDIAN_ANIMALS } from '@/lib/guardianAnimals';
import {
  GUARDIAN_ACCENT_HEX,
  GUARDIAN_BONUS_TEXT,
  GuardianThumbDock,
} from './GuardianCinematicStage';
import { GuardianTacticalProgression } from './GuardianTacticalProgression';
import { getStatusColor } from '@/lib/utils';
import { SRSFlashcardPlayer } from './SRSFlashcardPlayer';
import { StudentAchievements } from './StudentAchievements';
import { RetentionFunnelDashboard } from './RetentionFunnelDashboard';
import { ConsistencyHeatmap } from './ConsistencyHeatmap';
import { VerticalizedEditalProgress } from './VerticalizedEditalProgress';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar 
} from 'recharts';

interface AnalyticsDashboardProps {
  metrics: UserMetrics;
  selectedExam: ExamNotice;
  flashcards: Flashcard[];
  mistakes?: MistakeEntry[];
  studentProfile?: StudentProfile;
  onUpdateProfile?: (updated: StudentProfile) => void;
  userPlan?: SubscriptionPlan;
  onOpenPricing?: () => void;
  onSelectPlan?: (plan: SubscriptionPlan) => void;
  onGoHome?: () => void;
  onReviewFlashcard: (flashcardId: string, rating: 'facil' | 'bom' | 'dificil' | 'errei') => void;
  onAddNewFlashcard?: (card: Flashcard) => void;
  onGoToSimulator: (subjectId?: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  metrics,
  selectedExam,
  flashcards,
  mistakes = [],
  studentProfile,
  onUpdateProfile,
  userPlan = 'aspirante',
  onOpenPricing,
  onSelectPlan,
  onGoHome,
  onReviewFlashcard,
  onAddNewFlashcard,
  onGoToSimulator,
  onNavigateTab
}) => {
  const guardian = GUARDIAN_ANIMALS.find((g) => g.id === studentProfile?.guardianAnimalId) || GUARDIAN_ANIMALS[0];
  const [dockOpen, setDockOpen] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'journey' | 'technical' | 'retention'>('journey');
  const [showSRSPlayer, setShowSRSPlayer] = useState(false);
  const [selectedTopicForFocus, setSelectedTopicForFocus] = useState<string | null>(null);
  const [activeFlashcardIndex, setActiveFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Data for Error Breakdown Donut
  const errorData = [
    { name: 'Pegadinha de Banca', value: metrics.errorDistribution.pegadinha_banca, color: '#F43F5E' },
    { name: 'Lacuna Teórica', value: metrics.errorDistribution.lacuna_teorica, color: '#8B5CF6' },
    { name: 'Leitura Apressada', value: metrics.errorDistribution.leitura_apressada, color: '#F59E0B' },
    { name: 'Curva de Esquecimento', value: metrics.errorDistribution.curva_esquecimento, color: '#06B6D4' }
  ];

  // Data for Banca Alignment
  const bancaAlignmentData = metrics.bancaAlignment.map((b) => ({
    banca: b.banca,
    SeuIndice: b.userProficiency,
    ExigenciaBanca: b.bancaRequirement
  }));

  const currentFlashcard = flashcards[activeFlashcardIndex] || flashcards[0];

  const handleFlashcardRating = (rating: 'facil' | 'bom' | 'dificil' | 'errei') => {
    if (currentFlashcard) {
      onReviewFlashcard(currentFlashcard.id, rating);
    }
    setIsFlipped(false);
    if (activeFlashcardIndex < flashcards.length - 1) {
      setActiveFlashcardIndex((prev) => prev + 1);
    } else {
      setActiveFlashcardIndex(0);
    }
  };

  if (showSRSPlayer) {
    return (
      <SRSFlashcardPlayer
        flashcards={flashcards}
        onReviewCard={onReviewFlashcard}
        onAddNewCard={onAddNewFlashcard}
        onClose={() => setShowSRSPlayer(false)}
        userPlan={userPlan}
        onOpenPricing={onOpenPricing}
        onSelectPlan={onSelectPlan}
        onGoHome={onGoHome}
      />
    );
  }

  return (
    <HardPaywallGate
      moduleTitle="Painel de Evolução e Desempenho Cognitivo"
      moduleSubtitle="Acompanhe taxa de acerto líquida, precisão por disciplina, histórico de simulados e pontos de atenção em tempo real."
      features={[
        'Mapa completo de rendimento líquido descontando chutes',
        'Diagnóstico por disciplina para priorizar exatamente o que cai mais',
        'Acompanhamento de constância, horas líquidas e revisões',
        'Disponível para todos os assinantes ativos do Argus',
      ]}
      userPlan={userPlan}
      onOpenPricing={onOpenPricing}
      onSelectPlan={onSelectPlan}
      onGoHome={onGoHome}
    >
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-300 dark:border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/20 text-xs font-bold shadow-sm">
              Painel Analítico Cognitivo
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Edital: {selectedExam.title}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
            Painel de Desempenho & Mapeamento de Vulnerabilidades
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Mapeamento em tempo real da sua precisão por disciplina, classificação dos erros e predição de nota de corte.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3.5 py-1.5 rounded-2xl bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-300 dark:border-cyan-500/30 flex items-center gap-2 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Blindagem {selectedExam.banca || 'FGV'}: <strong className="text-cyan-600 dark:text-cyan-400 font-black">{metrics.globalAccuracy}% ({metrics.totalAnswered === 0 ? 'Iniciando' : metrics.globalAccuracy >= 75 ? 'Blindado' : 'Em Evolução'})</strong>
            </span>
          </div>

          <div className="px-3.5 py-1.5 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 flex items-center gap-2 shadow-sm">
            <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Acerto Global: <strong className="text-indigo-600 dark:text-indigo-400">{metrics.globalAccuracy}%</strong>
            </span>
          </div>
        </div>
      </div>

      {/* 7 Leis de UX: Ação Principal de 1 Clique no Topo (Fitts + Von Restorff) & Efeito Zeigarnik */}
      <div className="mt-6 p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-blue-900/90 via-indigo-900/90 to-slate-900 border border-blue-500/30 text-white shadow-xl shadow-blue-950/20 flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              Ação Rápida em 1 Clique
            </span>
            <span className="text-xs text-slate-300 font-semibold">
              Edital Alvo: {studentProfile?.targetExamTitle || selectedExam.title}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Treino Rápido de 10 Questões Calibradas
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Inicie imediatamente uma sessão de estudo filtrada para a banca <strong>{studentProfile?.targetBanca || selectedExam.banca || 'FGV'}</strong> sem perder tempo configurando filtros manuais.
          </p>

          {/* Efeito Zeigarnik: Checklist com primeiro passo já concluído */}
          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-300">
            <span className="flex items-center gap-1 font-bold text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> Edital Alvo Definido
            </span>
            <span className="text-slate-500">•</span>
            <span className="flex items-center gap-1 text-slate-300">
              <span className="w-3.5 h-3.5 rounded-full border border-slate-400 flex items-center justify-center text-[9px] font-mono">2</span>
              Resolver Bateria de 10 Questões
            </span>
            <span className="text-slate-500">•</span>
            <span className="flex items-center gap-1 text-slate-300">
              <span className="w-3.5 h-3.5 rounded-full border border-slate-400 flex items-center justify-center text-[9px] font-mono">3</span>
              Revisar Flashcards do Dia
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 relative z-10 shrink-0">
          {/* CTA Primário Dominante (Fitts: min-h-48px) */}
          <button
            onClick={() => onGoToSimulator()}
            className="min-h-[48px] px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2.5 shadow-xl shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>Iniciar Treino Rápido</span>
            <span className="text-xs opacity-75 font-mono">⚡ 1 Clique</span>
          </button>
        </div>
      </div>

      {/* Card de Diretriz Tática Hiper-Personalizada do Guardião (Palco Cinematográfico Obsidian) */}
      {studentProfile && (() => {
        const accent = GUARDIAN_ACCENT_HEX[guardian.id] || '#3B82F6';
        const bonusText = GUARDIAN_BONUS_TEXT[guardian.id] || guardian.cognitiveStyle;
        const statItems = [
          { label: 'Foco', value: guardian.stats.foco, color: accent },
          { label: 'Velocidade', value: guardian.stats.velocidade, color: '#38BDF8' },
          { label: 'Resiliência', value: guardian.stats.resiliencia, color: '#34D399' },
          { label: 'Estratégia', value: guardian.stats.estrategia, color: '#818CF8' },
        ];

        return (
          <div className="mt-6 relative overflow-hidden rounded-[28px] p-5 sm:p-7 border border-white/10 bg-[#080C14] shadow-2xl space-y-5">
            <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
              {/* Arena Hero + Identidade */}
              <div className="flex flex-col sm:flex-row items-center gap-5 flex-1 min-w-0">
                <div className="relative flex items-center justify-center w-[164px] h-[164px] shrink-0">
                  <svg
                    width="216"
                    height="216"
                    viewBox="0 0 216 216"
                    className="absolute pointer-events-none select-none"
                    aria-hidden="true"
                  >
                    <defs>
                      <radialGradient id="dashGuardianHalo" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor={accent} stopOpacity="0.44" />
                        <stop offset="55%" stopColor={accent} stopOpacity="0.14" />
                        <stop offset="100%" stopColor="#080C14" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <rect x="0" y="0" width="216" height="216" fill="url(#dashGuardianHalo)" />
                    <circle
                      cx="108"
                      cy="108"
                      r="80"
                      fill="none"
                      stroke={accent}
                      strokeOpacity="0.45"
                      strokeWidth="1.4"
                      strokeDasharray="5 5"
                    />
                  </svg>

                  <div
                    className="relative w-[138px] h-[138px] rounded-full overflow-hidden bg-[#080C14] border-[2.5px] transition-all duration-300"
                    style={{
                      borderColor: accent,
                      boxShadow: `0 8px 24px ${accent}66`,
                    }}
                  >
                    <img
                      src={guardian.avatar3dUrl || `/images/avatars/${guardian.id}.webp`}
                      alt={guardian.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div
                    className="absolute bottom-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-full border shadow-md"
                    style={{
                      backgroundColor: '#0F172A',
                      borderColor: accent,
                    }}
                  >
                    <Sparkles className="w-2.5 h-2.5 text-white shrink-0" />
                    <span className="text-[9.5px] font-extrabold tracking-[0.06em] text-white uppercase leading-none">
                      {guardian.archetype}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 flex-1 min-w-0 text-center sm:text-left w-full">
                  <div>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-extrabold uppercase tracking-wider text-slate-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        Passaporte Cognitivo
                      </span>
                      {onUpdateProfile && (
                        <button
                          type="button"
                          onClick={() => setDockOpen((prev) => !prev)}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.06] hover:bg-white/10 border border-white/15 text-[10px] font-bold text-slate-200 transition-colors cursor-pointer"
                        >
                          <span>{dockOpen ? 'Ocultar Guardiões' : 'Trocar Guardião'}</span>
                          {dockOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                      )}
                    </div>

                    <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                      {studentProfile.warName || studentProfile.name || 'Concurseiro(a)'}
                    </h2>
                    <p className="text-xs font-semibold text-slate-300 mt-0.5">
                      {guardian.name} • <span style={{ color: accent }}>{guardian.superpower}</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {statItems.map((st) => (
                      <div
                        key={st.label}
                        className="rounded-xl border border-white/[0.08] px-2.5 py-2 flex flex-col gap-1"
                        style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)' }}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10.5px] font-semibold text-slate-300">{st.label}</span>
                          <span className="text-[10.5px] font-extrabold" style={{ color: st.color }}>
                            {st.value}%
                          </span>
                        </div>
                        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{ width: `${st.value}%`, backgroundColor: st.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Target className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Alvo: <strong className="text-white">{studentProfile.targetExamTitle || selectedExam.title}</strong></span>
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-sky-400" />
                      <span>Banca: <strong className="text-sky-300">{studentProfile.targetBanca || selectedExam.banca || 'Geral'}</strong></span>
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Meta: <strong className="text-emerald-300">{studentProfile.dailyHoursGoal || 4}h/dia</strong></span>
                    </span>
                  </div>

                  <div
                    className="inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-left"
                    style={{
                      backgroundColor: 'rgba(5, 150, 105, 0.16)',
                      borderColor: 'rgba(52, 211, 153, 0.35)',
                    }}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-[11px] font-semibold text-emerald-200">{bonusText}</span>
                  </div>
                </div>
              </div>

              {/* Lado Direito: Calcanhar de Aquiles & Ações Rápidas */}
              <div className="flex flex-col sm:flex-row xl:flex-col items-stretch gap-3 shrink-0">
                <div className="px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/25 space-y-0.5">
                  <div className="flex items-center gap-1.5 text-rose-400 text-[11px] font-black uppercase tracking-wider">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Calcanhar de Aquiles Declarado</span>
                  </div>
                  <p className="text-sm font-black text-white">
                    {studentProfile.weakSubject || 'Direito Administrativo'}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Prioridade 60/40 no Ciclo e na Arena
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onGoToSimulator(studentProfile.weakSubject || 'Direito Administrativo')}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-black shadow-lg shadow-blue-500/25 active:scale-95 transition-all cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-300" />
                    <span>Atacar na Arena</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab?.('cycle')}
                    className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 text-slate-200 text-xs font-bold border border-white/10 active:scale-95 transition-all cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Ver Grade de {studentProfile.dailyHoursGoal || 4}h</span>
                  </button>
                </div>
              </div>
            </div>

            {dockOpen && onUpdateProfile && (
              <GuardianThumbDock
                selectedId={guardian.id}
                recommendedId={guardian.id}
                onSelect={(id) => onUpdateProfile({ ...studentProfile, guardianAnimalId: id })}
              />
            )}
          </div>
        );
      })()}

      {/* Progressão Tática dos Guardiões (Créditos de Precisão, 3 Patentes & Recompensas Utilitárias) */}
      <div className="mt-6">
        <GuardianTacticalProgression
          metrics={metrics}
          mistakes={mistakes}
          flashcards={flashcards}
          studentProfile={studentProfile}
          onNavigateTab={onNavigateTab}
        />
      </div>

      {/* Sub-tab Navigation (Jornada vs Diagnóstico Técnico) */}
      <div className="mt-6 flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-white/10 w-full sm:w-fit">
        <button
          onClick={() => setActiveSubTab('journey')}
          className={`flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'journey'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-dark-bg hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4 text-amber-300" />
          <span>Jornada, Metas &amp; Conquistas</span>
        </button>

        <button
          onClick={() => setActiveSubTab('technical')}
          className={`flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'technical'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-dark-bg hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Diagnóstico Técnico &amp; Gráficos</span>
        </button>

        <button
          onClick={() => setActiveSubTab('retention')}
          className={`flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'retention'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-dark-bg hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span>Funil &amp; Retenção B2C</span>
        </button>
      </div>

      {/* Condicional: Abas */}
      {activeSubTab === 'journey' ? (
        <div className="mt-8">
          <StudentAchievements
            metrics={metrics}
            selectedExam={selectedExam}
            onGoToSimulator={onGoToSimulator}
            onGoToTab={onNavigateTab}
          />
        </div>
      ) : activeSubTab === 'retention' ? (
        <div className="mt-8">
          <RetentionFunnelDashboard />
        </div>
      ) : (
        <>
          {/* Top 4 KPI Metric Cards */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Cutoff Probability */}
        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md p-5 rounded-3xl border border-indigo-500/30 relative overflow-hidden glow-brand shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-bold uppercase tracking-wider">Probabilidade de Aprovação</span>
            <Target className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">{metrics.probabilityOfPassing}%</span>
            <span className="text-xs font-bold text-emerald-400">{metrics.totalAnswered > 0 ? 'Em progresso' : 'Inicie seus treinos'}</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Nota de corte estimada: {metrics.estimatedCutoffScore}%</p>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 mt-3">
            <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${metrics.probabilityOfPassing}%` }} />
          </div>
        </div>

        {/* Card 2: Streak */}
        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md p-5 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-bold uppercase tracking-wider">Constância de Estudos</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-400">{metrics.streakDays} dias</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Recorde: {metrics.streakDays}d</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Consolidação contínua de memória</p>
        </div>

        {/* Card 3: Total Questions Answered */}
        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md p-5 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-bold uppercase tracking-wider">Questões Realizadas</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">{metrics.totalAnswered}</span>
            <span className="text-xs text-emerald-400 font-bold">{metrics.totalCorrect} acertos</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{metrics.totalAnswered > 0 ? 'Histórico ativo na Arena' : 'Nenhuma questão respondida ainda'}</p>
        </div>

        {/* Card 4: SRS Flashcards Deck */}
        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md p-5 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-bold uppercase tracking-wider">Deck de Repetição Espaçada</span>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-cyan-600 dark:text-cyan-400">{flashcards.length} cards</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Agendados p/ revisão</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Gerados a partir de diagnósticos cognitivos</p>
        </div>

      </div>

      {/* 1. GITHUB STYLE CONSISTENCY HEATMAP */}
      <div className="mt-8">
        <ConsistencyHeatmap
          streakDays={metrics.streakDays}
          longestStreak={metrics.streakDays}
          totalQuestionsYear={metrics.totalAnswered}
        />
      </div>

      {/* 2. EDITAL VERTICALIZADO: TEORIA LIDA VS ACERTOS REAIS & BLINDAGEM DA BANCA */}
      <div className="mt-8">
        <VerticalizedEditalProgress
          selectedExam={selectedExam}
          metrics={metrics}
          onSubjectClick={(subjId) => onGoToSimulator(subjId)}
        />
      </div>

      {/* INTERACTIVE TOPIC HEATMAP */}
      <div className="mt-10 glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-300 dark:border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Mapeamento Diagnóstico Visual
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5">
              Mapa de Calor: Proficiência & Vulnerabilidades
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Selecione um tópico para analisar sua precisão e acionar baterias de revisão direcionadas.
            </p>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-500" />
              <span className="text-slate-600 dark:text-slate-300">Ponto Crítico (&lt; 50%)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-slate-600 dark:text-slate-300">Em Desenvolvimento (50-70%)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-slate-600 dark:text-slate-300">Consolidado (&gt; 70%)</span>
            </span>
          </div>
        </div>

        {/* Heatmap Grid by Subject */}
        <div className="mt-8 space-y-6">
          {selectedExam.subjects.map((subject) => (
            <div key={subject.id} className="bg-white dark:bg-dark-surface/60 p-5 rounded-2xl border border-slate-200 dark:border-white/5">
              
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold text-xs border border-indigo-200 dark:border-indigo-500/30">
                    Peso {subject.weight}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{subject.name}</h3>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {subject.relevancePercentage}% do peso do edital
                </span>
              </div>

              {/* Topics Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {subject.topics.map((topic) => {
                  const accuracy = topic.accuracyRate ?? 0;
                  return (
                    <div
                      key={topic.id}
                      onClick={() => setSelectedTopicForFocus(topic.name)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer hover:scale-[1.02] flex flex-col justify-between ${getStatusColor(topic.status)}`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold leading-snug">{topic.name}</h4>
                          <span className="text-[11px] font-black shrink-0 font-mono">
                            {accuracy}%
                          </span>
                        </div>

                        {topic.articlesOrLaws && topic.articlesOrLaws.length > 0 && (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-2 truncate flex items-center gap-1">
                            <FileText className="w-3 h-3 text-indigo-500 shrink-0 inline" />
                            <span>{topic.articlesOrLaws[0]}</span>
                          </p>
                        )}
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-300 dark:border-white/10 flex items-center justify-between text-[10px]">
                        <span className="font-semibold uppercase tracking-wider">{topic.status}</span>
                        <span className="text-slate-600 dark:text-slate-300">Cobrança {topic.frequencyInBanca}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          ))}
        </div>

      </div>

      {/* Two Column Charts: Error Distribution & Banca Radar */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Error Breakdown (Donut Chart) */}
        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-blue-500 dark:text-blue-400" />
                <span>Distribuição dos Tipos de Erro</span>
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              A IA classifica a raiz cognitiva de cada erro para calibrar seu próximo ciclo.
            </p>

            <div className="h-64 mt-4 flex items-center justify-center">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={errorData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {errorData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ background: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-xs text-slate-500">Carregando métricas...</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-200 dark:border-white/5 text-xs">
            {errorData.map((e) => (
              <div key={e.name} className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: e.color }} />
                <span className="truncate">{e.name}: <strong>{e.value}</strong></span>
              </div>
            ))}
          </div>
        </div>

        {/* Banca Alignment (Radar/Bar Chart) */}
        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Índice de Alinhamento com a Banca</span>
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Comparativo do seu rendimento atual contra o perfil histórico de cobrança.
            </p>

            <div className="h-64 mt-4 flex items-center justify-center">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bancaAlignmentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="banca" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
                    <Tooltip contentStyle={{ background: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' }} />
                    <Bar dataKey="SeuIndice" fill="#6366f1" radius={[6, 6, 0, 0]} name="Seu Índice (%)" />
                    <Bar dataKey="ExigenciaBanca" fill="#94a3b8" stroke="#64748b" radius={[6, 6, 0, 0]} name="Ponto de Corte Médio (%)" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-xs text-slate-500">Carregando radar...</div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/5 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>Banca do Concurso: <strong className="text-slate-800 dark:text-slate-200">{selectedExam.banca}</strong></span>
            <span className="text-indigo-600 dark:text-indigo-400 font-bold">
              {metrics.totalAnswered > 0
                ? `Gap para a posse: ~${Math.max(0, Math.round(metrics.estimatedCutoffScore - metrics.globalAccuracy))}%`
                : 'Gap para a posse: — (0 questões)'}
            </span>
          </div>
        </div>

      </div>

      {/* ACTIVE FLASHCARDS SPACED REPETITION DECK */}
      {currentFlashcard && (
        <div className="mt-10 glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-indigo-500/30 glow-brand shadow-sm">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-300 dark:border-white/10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Revisão Ativa de Curva de Esquecimento (SRS)
              </span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                Deck de Flashcards Baseado nos Seus Erros
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Card {activeFlashcardIndex + 1} de {flashcards.length}
              </span>
              <button
                type="button"
                onClick={() => setShowSRSPlayer(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-extrabold text-xs transition-all shadow-md shadow-blue-600/25 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Abrir Player SRS Completo (Anki)</span>
              </button>
            </div>
          </div>

          {/* Interactive Flip Card */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="mt-6 min-h-[180px] p-6 sm:p-8 rounded-2xl bg-white dark:bg-dark-card border border-indigo-500/30 hover:border-indigo-500/60 cursor-pointer flex flex-col justify-between transition-all shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between text-[11px] text-indigo-600 dark:text-indigo-400 font-bold mb-3">
                <span>{currentFlashcard.subjectName} • {currentFlashcard.topicName}</span>
                <span>{isFlipped ? 'VERSO (RESPOSTA)' : 'FRENTE (PERGUNTA)'}</span>
              </div>
              
              <p className="text-sm sm:text-base text-slate-900 dark:text-white font-medium leading-relaxed whitespace-pre-line">
                {isFlipped ? currentFlashcard.back : currentFlashcard.front}
              </p>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{isFlipped ? 'Clique para ver a pergunta' : 'Clique no cartão para virar a resposta'}</span>
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            </div>
          </div>

          {/* Spaced Repetition Rating Buttons */}
          {isFlipped && (
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fadeIn">
              <button
                onClick={() => handleFlashcardRating('errei')}
                className="py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/20 hover:bg-rose-100 dark:hover:bg-rose-500/30 border border-rose-200 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 font-bold text-xs transition-colors"
              >
                Errei (Rever Hoje)
              </button>
              <button
                onClick={() => handleFlashcardRating('dificil')}
                className="py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/30 border border-amber-200 dark:border-amber-500/40 text-amber-700 dark:text-amber-300 font-bold text-xs transition-colors"
              >
                Difícil (Rever em 1d)
              </button>
              <button
                onClick={() => handleFlashcardRating('bom')}
                className="py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 border border-indigo-200 dark:border-indigo-500/40 text-indigo-700 dark:text-indigo-300 font-bold text-xs transition-colors"
              >
                Bom (Rever em 3d)
              </button>
              <button
                onClick={() => handleFlashcardRating('facil')}
                className="py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/30 border border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs transition-colors"
              >
                Fácil (Rever em 7d)
              </button>
            </div>
          )}

        </div>
      )}
        </>
      )}

    </div>
    </HardPaywallGate>
  );
};
