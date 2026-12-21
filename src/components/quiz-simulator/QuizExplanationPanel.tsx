'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Scale,
  Check,
  Plus,
  BrainCircuit,
  Loader2,
  Sparkles,
  Target,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import { Question, Flashcard, SubscriptionPlan } from '@/lib/types';
import { AIFeedbackVote } from '@/components/AIFeedbackVote';
import { useAuthStore } from '@/store/useAuthStore';
import { evaluateAttemptAutomation } from '@/lib/autoCognitivePipeline';

interface CognitiveDiagnosisResult {
  diagnosisTitle: string;
  errorType: string;
  cognitiveSummary: string;
  bancaTrapAnalysis: string;
  actionableAdvice: string;
  suggestedReviewTopic: string;
}

interface QuizExplanationPanelProps {
  currentQuestion: Question;
  selectedOptionId: string | null;
  confidence?: 'alta' | 'media' | 'chute';
  userPlan?: SubscriptionPlan;
  zenFlashcardSaved: boolean;
  setZenFlashcardSaved: (saved: boolean) => void;
  onAddFlashcard: (flashcard: Flashcard) => void;
}

const ERROR_TYPE_LABELS: Record<string, string> = {
  pegadinha_banca: 'Pegadinha de Banca',
  lacuna_teorica: 'Lacuna Teórica',
  curva_esquecimento: 'Curva do Esquecimento',
  leitura_apressada: 'Leitura Apressada',
};

export const QuizExplanationPanel: React.FC<QuizExplanationPanelProps> = ({
  currentQuestion,
  selectedOptionId,
  confidence = 'alta',
  userPlan = 'aspirante',
  zenFlashcardSaved,
  setZenFlashcardSaved,
  onAddFlashcard,
}) => {
  const [isGeneratingDiagnosis, setIsGeneratingDiagnosis] = useState(false);
  const [aiEnhancedDiagnosis, setAiEnhancedDiagnosis] = useState<CognitiveDiagnosisResult | null>(null);

  useEffect(() => {
    setAiEnhancedDiagnosis(null);
    setIsGeneratingDiagnosis(false);
  }, [currentQuestion.id, selectedOptionId]);

  const selectedOption = selectedOptionId
    ? currentQuestion.options.find((o) => o.id === selectedOptionId)
    : null;
  const isCorrect = Boolean(selectedOption?.isCorrect);

  const autoOutcome = useMemo(
    () =>
      selectedOptionId
        ? evaluateAttemptAutomation(currentQuestion, selectedOptionId, confidence)
        : null,
    [currentQuestion, selectedOptionId, confidence]
  );

  const activeDiagnosis: CognitiveDiagnosisResult | null = useMemo(() => {
    if (aiEnhancedDiagnosis) return aiEnhancedDiagnosis;
    if (!autoOutcome) return null;
    return {
      diagnosisTitle: autoOutcome.diagnosisTitle,
      errorType:
        isCorrect && !autoOutcome.isFragileGuess
          ? 'Domínio Validado'
          : ERROR_TYPE_LABELS[autoOutcome.errorType] || 'Diagnóstico Automático',
      cognitiveSummary: autoOutcome.cognitiveSummary,
      bancaTrapAnalysis: autoOutcome.bancaTrapAnalysis,
      actionableAdvice: autoOutcome.actionableAdvice,
      suggestedReviewTopic: currentQuestion.topicName,
    };
  }, [aiEnhancedDiagnosis, autoOutcome, currentQuestion.topicName, isCorrect]);

  const wasAutoShielded = Boolean(autoOutcome?.autoMistake || autoOutcome?.autoFlashcard);

  const handleGenerateDeepDiagnosis = async () => {
    setIsGeneratingDiagnosis(true);
    try {
      const token = useAuthStore.getState().token;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token && !token.startsWith('jwt_mock_')) {
        headers.Authorization = `Bearer ${token}`;
      }
      const response = await fetch('/api/diagnosis', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          questionId: currentQuestion.id,
          questionStatement: currentQuestion.statement,
          banca: currentQuestion.banca,
          subject: currentQuestion.subjectName,
          topic: currentQuestion.topicName,
          selectedOptionText: selectedOption?.text || '',
          isCorrect,
          confidenceLevel: confidence,
          knownLawArticle: currentQuestion.codeCitation,
          knownExplanation: currentQuestion.explanation,
          knownTrap: currentQuestion.cognitiveAnalysis?.commonTrap,
        }),
      });
      const json = await response.json();
      const data = json?.data || json;
      if (data && (data.cognitiveSummary || data.actionableAdvice || data.diagnosisTitle || data.explanation || data.bancaTrapIdentified)) {
        setAiEnhancedDiagnosis({
          diagnosisTitle:
            data.diagnosisTitle ||
            autoOutcome?.diagnosisTitle ||
            `Análise Neural • ${currentQuestion.topicName}`,
          errorType:
            ERROR_TYPE_LABELS[data.errorType] ||
            data.errorType ||
            (isCorrect ? 'Domínio Validado' : 'Pegadinha de Banca'),
          cognitiveSummary:
            data.cognitiveSummary ||
            data.exactLawQuote ||
            autoOutcome?.cognitiveSummary ||
            currentQuestion.explanation,
          bancaTrapAnalysis:
            data.bancaTrapAnalysis ||
            data.bancaTrapIdentified ||
            autoOutcome?.bancaTrapAnalysis ||
            'Atenção a palavras absolutas, exceções legais e inversões de prazo.',
          actionableAdvice:
            data.actionableAdvice ||
            autoOutcome?.actionableAdvice ||
            'Blindagem automática registrada no seu deck SM-2.',
          suggestedReviewTopic: data.suggestedReviewTopic || currentQuestion.topicName,
        });
      }
    } catch {
      // Mantém o diagnóstico automático já exibido sem erro visual
    } finally {
      setIsGeneratingDiagnosis(false);
    }
  };

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-dark-card border-2 border-indigo-500/35 shadow-lg space-y-4 animate-fadeIn">
      {/* Header de Gabarito & Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-2.5 flex-wrap">
          {isCorrect ? (
            <span className="flex items-center gap-1.5 text-xs font-black text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-500/20 px-3.5 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-500/30">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Gabarito Correto!
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-xs font-black text-rose-700 dark:text-rose-300 bg-rose-100 dark:bg-rose-500/20 px-3.5 py-1.5 rounded-xl border border-rose-300 dark:border-rose-500/30">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              Resposta Incorreta
            </span>
          )}
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Gabarito Oficial:{' '}
            {currentQuestion.options.length === 2
              ? currentQuestion.options.find((o) => o.isCorrect)?.text || 'CERTO'
              : `Letra ${String.fromCharCode(
                  65 + Math.max(0, currentQuestion.options.findIndex((o) => o.isCorrect))
                )}`}
          </span>
        </div>

        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          Banca: {currentQuestion.banca} • {currentQuestion.year}
        </span>
      </div>

      {/* Selo de Blindagem 100% Automática (Zero Cliques) */}
      {wasAutoShielded && autoOutcome && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold">
            <Zap className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>
              {!isCorrect
                ? `Blindagem Automática Ativa: enviada ao Modo Revanche + Flashcard SM-2 agendado para ${
                    autoOutcome.reviewIntervalDays === 1 ? 'amanhã (24h)' : `${autoOutcome.reviewIntervalDays} dias`
                  }.`
                : 'Palpite Detectado: Flashcard SM-2 criado automaticamente (revisão em 48h) para eliminar dependência de sorte.'}
            </span>
          </div>
          <span className="text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-200">
            Automático • 0 cliques
          </span>
        </div>
      )}

      {/* Card do Diagnóstico Cognitivo Automático (Sempre visível na hora!) */}
      {activeDiagnosis && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-indigo-50 via-blue-50/70 to-cyan-50/70 dark:from-indigo-950/50 dark:via-slate-900 dark:to-cyan-950/40 border-2 border-indigo-400/50 space-y-3 animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-indigo-700 dark:text-cyan-300 font-black text-xs sm:text-sm">
              <BrainCircuit className="w-4 h-4 shrink-0" />
              <span>{activeDiagnosis.diagnosisTitle}</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-600/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 text-[10px] font-black uppercase">
              {activeDiagnosis.errorType}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            {activeDiagnosis.cognitiveSummary}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10">
              <span className="font-black text-rose-600 dark:text-rose-400 flex items-center gap-1 mb-1">
                <ShieldAlert className="w-3.5 h-3.5" /> Raio-X da Banca ({currentQuestion.banca})
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-snug">
                {activeDiagnosis.bancaTrapAnalysis}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10">
              <span className="font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mb-1">
                <Target className="w-3.5 h-3.5" /> Próximo Passo ({activeDiagnosis.suggestedReviewTopic})
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-snug">
                {activeDiagnosis.actionableAdvice}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Explicação da Banca / Comentário do Especialista */}
      <div className="space-y-2">
        <h4 className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>Fundamentação Oficial Auditada:</span>
        </h4>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line font-normal">
          {currentQuestion.explanation}
        </p>
      </div>

      {/* Citação Direta da Lei Seca */}
      {currentQuestion.codeCitation && (
        <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-500/30 text-xs flex items-start gap-3">
          <Scale className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold text-indigo-950 dark:text-indigo-200 block">
              Legislação / Lei Seca Vinculada:
            </span>
            <span className="font-mono text-indigo-700 dark:text-indigo-300 text-xs">
              {currentQuestion.codeCitation}
            </span>
          </div>
        </div>
      )}

      {/* Barra de Ações Secundárias + Feedback */}
      <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {userPlan !== 'aspirante' && (
            <button
              type="button"
              disabled={isGeneratingDiagnosis}
              onClick={handleGenerateDeepDiagnosis}
              className="px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-md shadow-indigo-600/20 disabled:opacity-60"
            >
              {isGeneratingDiagnosis ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Gerando explicação detalhada com IA...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {aiEnhancedDiagnosis
                      ? 'Explicação Detalhada Atualizada ✓'
                      : 'Explicação Detalhada com IA (Artigo + Pegadinha)'}
                  </span>
                </>
              )}
            </button>
          )}

          {!wasAutoShielded && (
            <button
              type="button"
              onClick={() => {
                const correctOpt = currentQuestion.options.find((o) => o.isCorrect);
                onAddFlashcard({
                  id: 'fc-' + Date.now(),
                  subjectName: currentQuestion.subjectName,
                  topicName: currentQuestion.topicName,
                  front:
                    '[' +
                    currentQuestion.banca +
                    ' / ' +
                    currentQuestion.subjectName +
                    ']\n' +
                    currentQuestion.statement.slice(0, 180) +
                    '...',
                  back:
                    'Gabarito: ' +
                    (correctOpt ? correctOpt.text : '') +
                    '\n\nFundamento: ' +
                    currentQuestion.explanation.slice(0, 200) +
                    '...\n\nBase Legal: ' +
                    (currentQuestion.codeCitation || ''),
                  errorOriginQuestionId: currentQuestion.id,
                  nextReviewDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
                  intervalDays: 3,
                  repetitions: 0,
                  easeFactor: 2.5,
                });
                setZenFlashcardSaved(true);
              }}
              className={
                'px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ' +
                (zenFlashcardSaved
                  ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40'
                  : 'bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-800 dark:text-white border border-slate-200 dark:border-white/15')
              }
            >
              {zenFlashcardSaved ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Flashcard Extra Salvo!</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 text-amber-500" />
                  <span>Fixar Flashcard Extra</span>
                </>
              )}
            </button>
          )}
        </div>

        <AIFeedbackVote
          questionId={currentQuestion.id}
          banca={currentQuestion.banca}
          subject={currentQuestion.subjectName}
        />
      </div>
    </div>
  );
};
