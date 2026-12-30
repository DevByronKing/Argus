'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  BrainCircuit,
  Zap,
  CheckCircle2,
  Flame,
  RotateCcw,
  Check,
  X,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { analytics } from '@/lib/analytics';
import { GoogleAIEngineBadge } from '@/components/GoogleAIEngineBadge';

interface LandingHeroProps {
  onStartEdital: () => void;
  onOpenPricing: () => void;
  onNavigateTab?: (tab: string) => void;
  onStartDiscursivas?: () => void;
  onOpenFlashChallenge?: () => void;
}

import { BANCAS_ORDER, TRAP_QUESTIONS, type TrapBanca } from './trapQuestionsData';
export { TRAP_QUESTIONS } from './trapQuestionsData';

export const LandingHero: React.FC<LandingHeroProps> = ({ 
  onStartEdital, 
  onOpenPricing, 
  onNavigateTab, 
  onStartDiscursivas,
  onOpenFlashChallenge
}) => {
  const [activeBanca, setActiveBanca] = useState<TrapBanca>('CEBRASPE');
  const [questionSlot, setQuestionSlot] = useState<0 | 1>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  const bancaQuestions = TRAP_QUESTIONS.filter((q) => q.banca === activeBanca);
  const currentTrap = bancaQuestions[questionSlot] || TRAP_QUESTIONS[0];
  // Cebraspe/Quadrix usam itens Certo/Errado; demais bancas usam múltipla escolha (A–E).
  const isTrueFalseTrap = currentTrap.options.length === 2;

  const handleSelectOption = (idx: number) => {
    setSelectedAnswer(idx);
    setIsRevealed(true);
  };

  const handleSelectBanca = (banca: TrapBanca) => {
    setActiveBanca(banca);
    setQuestionSlot(0);
    setSelectedAnswer(null);
    setIsRevealed(false);
  };

  const handleSelectSlot = (slot: 0 | 1) => {
    setQuestionSlot(slot);
    setSelectedAnswer(null);
    setIsRevealed(false);
  };

  const handleNextQuestion = () => {
    if (questionSlot === 0 && bancaQuestions.length > 1) {
      handleSelectSlot(1);
    } else {
      const currentBancaIdx = BANCAS_ORDER.indexOf(activeBanca);
      const nextBanca = BANCAS_ORDER[(currentBancaIdx + 1) % BANCAS_ORDER.length];
      handleSelectBanca(nextBanca);
    }
  };

  return (
    <div className="relative overflow-hidden font-sans">
      {/* Dynamic Ambient Mesh Canvas (Vibrant & High Energy) */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        {/* Luminous Glow Auras */}
        <div className="absolute -top-24 left-1/4 w-[min(600px,100vw)] h-[320px] sm:h-[400px] bg-gradient-to-tr from-indigo-500/25 via-blue-500/20 to-emerald-400/20 rounded-full blur-[110px] dark:from-indigo-600/35 dark:via-blue-600/25 dark:to-emerald-500/20" />
        <div className="absolute top-36 right-10 w-[min(450px,90vw)] h-[360px] sm:h-[450px] bg-emerald-500/15 rounded-full blur-[100px] dark:bg-emerald-600/20" />
      </div>

      <section className="relative pt-6 sm:pt-10 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        {/* ========================================================================= */}
        {/* SPLIT HERO: TEXTO DE IMPACTO À ESQUERDA + COCKPIT AO VIVO À DIREITA      */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 xl:gap-12 items-center">
          
          {/* Coluna Esquerda (5 ou 6 colunas): Mensagem Principal & Conversão */}
          <div className="lg:col-span-6 xl:col-span-5 text-left space-y-5">
            
            {/* Posicionamento & Selos Oficiais */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <GoogleAIEngineBadge variant="hero" />
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50/90 dark:bg-indigo-950/80 border border-indigo-200/90 dark:border-indigo-800 text-xs shadow-xs backdrop-blur-md">
                  <span className="font-bold text-[11px] text-indigo-700 dark:text-indigo-300">
                    Acelerador de Precisão
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    Bancas 2026
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-indigo-600 to-emerald-500 shrink-0" />
                <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 tracking-tight leading-snug">
                  Ecossistema de IA Aplicada a Estudos de Concursos Públicos e Exame de Ordem do Brasil
                </p>
              </div>
            </div>

            {/* Main Headline with Contrast & Vibrant Gradient */}
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-[-0.025em] leading-[1.12] text-slate-900 dark:text-slate-50 text-balance">
              Pare de colecionar PDFs. <br />
              <span className="text-indigo-600 dark:text-indigo-400">
                Nós desarmamos a banca
              </span>{' '}
              antes da prova.
            </h1>

            {/* Subtitle / Narrativa Elevada */}
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
              Você não é reprovado por falta de conteúdo, mas pelos distratores e pegadinhas que a banca armou e você não viu a olho nu. 
              Com visão onisciente sobre o seu edital — seja em concursos públicos ou no Exame de Ordem (OAB) —, o <strong className="font-extrabold text-indigo-600 dark:text-indigo-400">Argus</strong> expõe as armadilhas psicométricas das bancas examinadoras, neutraliza seus pontos cegos e blinda sua pontuação para você romper a barreira dos 80% de acertos.
            </p>

            {/* CTA Buttons - Linha Principal (Diagnóstico & Planos) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                onClick={() => {
                  analytics.track('cta_clicked', {
                    location: 'landing_hero_primary',
                    cta_label: 'Desarmar Meu Edital',
                  });
                  onStartEdital();
                }}
                className="min-h-[48px] px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-black text-sm sm:text-base shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2.5 transition-all transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500"
                id="landing-hero-primary-cta"
              >
                <BrainCircuit className="w-5 h-5 text-indigo-200 shrink-0" />
                <span>Desarmar Meu Edital</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              
              <button
                onClick={() => {
                  analytics.track('paywall_cta_clicked', {
                    location: 'landing_hero_secondary',
                    cta_label: 'Ver Planos & Preços',
                  });
                  const pricingSection = document.getElementById('pricing');
                  if (pricingSection) {
                    pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  } else {
                    onOpenPricing();
                  }
                }}
                className="min-h-[48px] px-5 py-3.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border-2 border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer whitespace-nowrap shrink-0"
              >
                <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Ver Planos &amp; Preços</span>
              </button>
            </div>

            {/* Quick Challenge Hook - Desafio Rápido de 2 Minutos (CTA terciário: 1 único botão sólido por seção) */}
            {onOpenFlashChallenge && (
              <div>
                <button
                  type="button"
                  id="landing-hero-flash-challenge"
                  onClick={() => {
                    analytics.track('cta_clicked', {
                      location: 'landing_hero_flash_challenge',
                      cta_label: 'Desafio 3 Pegadinhas',
                    });
                    onOpenFlashChallenge();
                  }}
                  className="group w-full sm:w-auto inline-flex items-center gap-3 min-h-[48px] px-3 py-2 -mx-3 rounded-xl text-left hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
                >
                  <span className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400 fill-amber-500/30" />
                  </span>
                  <span className="min-w-0 text-sm">
                    <span className="font-bold text-slate-900 dark:text-slate-100">Desafio das 3 Pegadinhas</span>
                    <span className="text-slate-500 dark:text-slate-400"> · teste de nivelamento em 2 min</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 group-hover:translate-x-1 group-hover:text-amber-600 transition-all" />
                </button>
              </div>
            )}

            {/* Micro-trust indicators */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400 font-semibold pt-1">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Acesso Imediato
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Garantia 7 Dias (CDC)
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Gabaritos &amp; TRI 2026
              </span>
            </div>

            {/* Faixa Útil de Cobertura das Bancas & OAB */}
            <div className="pt-2.5 flex items-center gap-3 border-t border-slate-200/80 dark:border-slate-800/80">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/25 ring-1 ring-indigo-500/30">
                <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-snug">
                <strong className="text-slate-900 dark:text-slate-200 font-bold">
                  Bancas &amp; OAB Mapeadas:
                </strong>{' '}
                Calibração psicométrica ativa contra pegadinhas para{' '}
                <strong className="text-indigo-600 dark:text-indigo-400 font-bold">
                  FGV, Cebraspe, FCC, Vunesp e Exame de Ordem
                </strong>.
              </p>
            </div>

          </div>

          {/* Coluna Direita (6 ou 7 colunas): COCKPIT INTERATIVO VISÍVEL E EXPANDIDO */}
          <div className="lg:col-span-6 xl:col-span-7">
            <div className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-lg)] p-5 sm:p-7 xl:p-8 space-y-5">
              
              {/* Header do Cockpit: Estilo Terminal MacOS Ampliado */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-rose-500" />
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  </div>
                  <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 ml-1">
                    Simulador de Pegadinhas • Teste ao Vivo
                  </span>
                </div>

                {/* Seletor de Bancas (Todas as 8 Bancas da Anamnese — Quebra limpa no mobile) */}
                <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-800/90 p-1 rounded-xl">
                  {BANCAS_ORDER.map((banca) => (
                    <button
                      key={banca}
                      type="button"
                      aria-pressed={activeBanca === banca}
                      onClick={() => handleSelectBanca(banca)}
                      className={`
                        min-h-[36px] px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-black font-mono transition-all cursor-pointer
                        ${activeBanca === banca 
                          ? 'bg-indigo-600 text-white shadow-sm' 
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }
                      `}
                    >
                      {banca === 'INSTITUTO AOCP' ? 'AOCP' : banca}
                    </button>
                  ))}
                </div>
              </div>

                {/* Informações da Questão em Destaque + Alternador Questão 1/2 e 2/2 */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full font-black bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs">
                      {currentTrap.banca}
                    </span>
                    <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => handleSelectSlot(0)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-black transition-all cursor-pointer ${
                          questionSlot === 0
                            ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                        }`}
                      >
                        Questão 1/2
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectSlot(1)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-black transition-all cursor-pointer ${
                          questionSlot === 1
                            ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                        }`}
                      >
                        Questão 2/2
                      </button>
                    </div>
                    <span className="text-slate-600 dark:text-slate-400 font-bold text-xs sm:text-sm">{currentTrap.discipline}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold font-mono text-xs sm:text-sm">
                    <Flame className="w-4 h-4" />
                    <span>Índice de Queda: {currentTrap.trapRate}</span>
                  </div>
                </div>

                {/* Enunciado Técnico da Questão (Tipografia e Área Ampliadas) */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                  <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                    {isTrueFalseTrap ? `"${currentTrap.statement}"` : currentTrap.statement}
                  </p>
                </div>

                {/* Opções Interativas de Resposta: Certo/Errado (Cebraspe/Quadrix) ou alternativas A–E (múltipla escolha) */}
                <div className={isTrueFalseTrap ? 'grid grid-cols-2 gap-3 sm:gap-4' : 'flex flex-col gap-2.5'}>
                  {currentTrap.options.map((opt, idx) => {
                    const isSelected = selectedAnswer === idx;
                    const isCorrect = opt.isCorrect;
                    let buttonStyle = 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-slate-800 dark:text-slate-200 shadow-sm';

                    if (isRevealed) {
                      if (isCorrect) {
                        buttonStyle = 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/30';
                      } else if (isSelected && !isCorrect) {
                        buttonStyle = 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-300 ring-2 ring-rose-500/30';
                      } else if (!isTrueFalseTrap) {
                        buttonStyle = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 opacity-60';
                      }
                    }

                    if (!isTrueFalseTrap) {
                      const letter = String.fromCharCode(65 + idx);
                      return (
                        <button
                          key={`${currentTrap.id}-${letter}`}
                          type="button"
                          onClick={() => handleSelectOption(idx)}
                          disabled={isRevealed}
                          className={`
                            w-full min-h-[48px] p-3 sm:p-3.5 rounded-2xl border-2 text-left text-xs sm:text-sm font-semibold leading-relaxed transition-all flex items-start gap-3 cursor-pointer disabled:cursor-default
                            ${buttonStyle}
                          `}
                        >
                          <span className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shrink-0 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            {letter}
                          </span>
                          <span className="flex-1 pt-0.5">{opt.label}</span>
                          {isRevealed && isCorrect && <Check className="w-5 h-5 mt-0.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                          {isRevealed && isSelected && !isCorrect && <X className="w-5 h-5 mt-0.5 text-rose-600 dark:text-rose-400 shrink-0" />}
                        </button>
                      );
                    }

                    return (
                      <button
                        key={`${currentTrap.id}-${opt.label}`}
                        type="button"
                        onClick={() => handleSelectOption(idx)}
                        disabled={isRevealed}
                        className={`
                          min-h-[48px] p-3.5 sm:p-4 rounded-2xl border-2 font-black text-sm sm:text-base transition-all flex items-center justify-between cursor-pointer hover:scale-[1.01] active:scale-[0.99]
                          ${buttonStyle}
                        `}
                      >
                        <span>Gabarito: <strong>{opt.label}</strong></span>
                        {isRevealed && isCorrect && <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                        {isRevealed && isSelected && !isCorrect && <X className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Revelação do Diagnóstico Cognitivo da IA (Área de Feedback Ampliada) */}
                {isRevealed && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-indigo-50/90 via-white to-emerald-50/90 dark:from-indigo-950/50 dark:via-slate-900 dark:to-emerald-950/50 border border-indigo-200 dark:border-indigo-800 space-y-2.5 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          Blindagem Cognitiva Ativada
                        </span>
                      </div>
                      <span className="text-xs font-black text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-950 px-2.5 py-0.5 rounded-full">
                        {currentTrap.explanation.trapName}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                      {currentTrap.explanation.trapDetail}
                    </p>

                    <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-indigo-700 dark:text-indigo-300 font-black">
                        💡 {currentTrap.explanation.rule}
                      </span>
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="inline-flex items-center gap-1 text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{questionSlot === 0 ? `Questão 2 da ${activeBanca}` : 'Próxima Banca'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Mini status footer inside Cockpit (sem botão duplicado com o hero principal) */}
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span>
                      O Argus decodifica <strong>todas as pegadinhas do seu concurso ou Exame da OAB</strong>.
                    </span>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-lg">
                    ⚡ 2.600+ Auditadas • 8 Bancas + IA
                  </span>
                </div>

            </div>
          </div>

        </div>

      </section>
    </div>
  );
};

