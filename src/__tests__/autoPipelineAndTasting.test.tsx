import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ALL_OFFICIAL_QUESTIONS } from '@/lib/questions';
import {
  DIAGNOSTIC_TASTING_LIMIT,
  evaluateAttemptAutomation,
  resolveTargetBanca,
  selectPersonalizedDiagnosticBattery,
  summarizeDiagnosticBlindspots,
} from '@/lib/autoCognitivePipeline';
import { PLAN_LIMITS } from '@/lib/aiEngine';
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_FAST_V4_MODEL,
  GEMINI_FLASH_MODEL,
  getGeminiCandidateModels,
} from '@/lib/geminiModels';
import { DiagnosticBlindspotPaywall } from '@/components/quiz-simulator/DiagnosticBlindspotPaywall';
import { QuizExplanationPanel } from '@/components/quiz-simulator/QuizExplanationPanel';

describe('Sprint 1 — Automação Zero-Clique, Degustação por Banca & Argus Neural Engine', () => {
  it('1. habilita exclusivamente modelos oficiais Google AI Studio Dez/2026 com Free Tier ativo (sem Paid-Only Carbon/Neon/Argon ou 2.5)', () => {
    expect(DEFAULT_GEMINI_MODEL).toBe('gemini-4-hydrogen');
    expect(GEMINI_FAST_V4_MODEL).toBe('gemini-4-hydrogen');
    expect(GEMINI_FLASH_MODEL).toBe('gemini-3.8-flash');
    expect(PLAN_LIMITS.pro.aiModel).toBe('gemini-3.8-flash');
    expect(PLAN_LIMITS.elite.aiModel).toBe('gemini-4-hydrogen');
    expect(PLAN_LIMITS.black.aiModel).toBe('gemini-4-hydrogen');

    const eliteCandidates = getGeminiCandidateModels(PLAN_LIMITS.elite.aiModel);
    expect(eliteCandidates[0]).toBe('gemini-4-hydrogen');
    expect(eliteCandidates).toContain('gemini-3.8-flash');
    expect(eliteCandidates).toContain('gemini-3.6-flash');
    expect(eliteCandidates).toContain('gemini-3.5-flash-lite');
    expect(eliteCandidates.some((m) => m.includes('carbon') || m.includes('neon') || m.includes('argon') || m.includes('2.5'))).toBe(false);
  });

  it('2. gera automaticamente entrada no Modo Revanche + Flashcard SM-2 (24h) ao errar com convicção alta', () => {
    const fgvQuestion = ALL_OFFICIAL_QUESTIONS.find((q) => q.banca === 'FGV')!;
    const wrongOpt = fgvQuestion.options.find((o) => !o.isCorrect)!;

    const outcome = evaluateAttemptAutomation(fgvQuestion, wrongOpt.id, 'alta', 1_700_000_000_000);

    expect(outcome.isCorrect).toBe(false);
    expect(outcome.autoMistake).not.toBeNull();
    expect(outcome.autoMistake?.question.id).toBe(fgvQuestion.id);
    expect(outcome.autoMistake?.question.banca).toBe('FGV');
    expect(outcome.autoFlashcard).not.toBeNull();
    expect(outcome.autoFlashcard?.intervalDays).toBe(1);
    expect(outcome.autoFlashcard?.easeFactor).toBe(2.3);
  });

  it('3. gera automaticamente Flashcard SM-2 preventivo (48h) quando o aluno acerta no chute/palpite', () => {
    const cebraspeQuestion = ALL_OFFICIAL_QUESTIONS.find((q) => q.banca === 'Cebraspe')!;
    const rightOpt = cebraspeQuestion.options.find((o) => o.isCorrect)!;

    const outcome = evaluateAttemptAutomation(cebraspeQuestion, rightOpt.id, 'chute', 1_700_000_000_000);

    expect(outcome.isCorrect).toBe(true);
    expect(outcome.isFragileGuess).toBe(true);
    expect(outcome.autoMistake).toBeNull();
    expect(outcome.autoFlashcard).not.toBeNull();
    expect(outcome.autoFlashcard?.intervalDays).toBe(2);
  });

  it('4. trava 100% da Bateria Diagnóstica de 7 questões na banca escolhida na Anamnese (ex.: FGV / OAB)', () => {
    expect(resolveTargetBanca({ targetExamTitle: 'Exame de Ordem OAB XLII' }, null)).toBe('FGV');

    const { banca, battery } = selectPersonalizedDiagnosticBattery(
      ALL_OFFICIAL_QUESTIONS,
      {
        targetBanca: 'FGV',
        targetExamTitle: 'OAB 1ª Fase',
        weakSubject: 'Direito Constitucional',
      },
      null
    );

    expect(banca).toBe('FGV');
    expect(battery).toHaveLength(DIAGNOSTIC_TASTING_LIMIT);
    expect(battery.every((q) => q.banca === 'FGV')).toBe(true);
    expect(battery[0].subjectName.toLowerCase()).toContain('constitucional');
  });

  it('5. renderiza selo Automático • 0 cliques no QuizExplanationPanel e Raio-X personalizado no DiagnosticBlindspotPaywall', () => {
    const fgvQuestion = ALL_OFFICIAL_QUESTIONS.find((q) => q.banca === 'FGV')!;
    const wrongOpt = fgvQuestion.options.find((o) => !o.isCorrect)!;

    const explanationHtml = renderToStaticMarkup(
      <QuizExplanationPanel
        currentQuestion={fgvQuestion}
        selectedOptionId={wrongOpt.id}
        confidence="alta"
        userPlan="aspirante"
        zenFlashcardSaved={false}
        setZenFlashcardSaved={vi.fn()}
        onAddFlashcard={vi.fn()}
      />
    );
    expect(explanationHtml).toContain('Blindagem Automática Ativa');
    expect(explanationHtml).toContain('Automático • 0 cliques');

    const summary = summarizeDiagnosticBlindspots(
      [
        {
          questionId: 'q1',
          banca: 'FGV',
          subjectName: 'Direito Constitucional',
          topicName: 'Controle de Constitucionalidade',
          isCorrect: false,
          confidence: 'alta',
          errorType: 'pegadinha_banca',
          autoCreatedMistake: true,
          autoCreatedFlashcard: true,
        },
        {
          questionId: 'q2',
          banca: 'FGV',
          subjectName: 'Direito Administrativo',
          topicName: 'Licitações (Lei 14.133/21)',
          isCorrect: true,
          confidence: 'chute',
          errorType: 'curva_esquecimento',
          autoCreatedMistake: false,
          autoCreatedFlashcard: true,
        },
      ],
      'FGV'
    );

    const paywallHtml = renderToStaticMarkup(
      <DiagnosticBlindspotPaywall
        summary={summary}
        targetExamTitle="Exame de Ordem OAB"
        onOpenPricing={vi.fn()}
        onSelectPlan={vi.fn()}
      />
    );

    expect(paywallHtml).toContain('Raio-X dos Seus Pontos Cegos na Banca FGV');
    expect(paywallHtml).toContain('1 treino(s) no Modo Revanche');
    expect(paywallHtml).toContain('2 Flashcard(s) SM-2');
    expect(paywallHtml).toContain('Controle de Constitucionalidade');
  });
});
