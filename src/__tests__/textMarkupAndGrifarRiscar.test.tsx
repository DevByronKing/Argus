import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  applySelectedTextMarkup,
  applyTokenIndicesMarkup,
  toggleWordMarkup,
  tokenizeStatement,
} from '@/lib/textMarkup';
import { QuizSimulator } from '@/components/QuizSimulator';
import { QuizZenModeOverlay } from '@/components/quiz-simulator/QuizZenModeOverlay';
import { ALL_OFFICIAL_QUESTIONS } from '@/lib/questions';

describe('Função Grifar e Riscar — Tokenização exata, seleção sem falsos positivos e renderização', () => {
  it('1. aplicar seleção de palavra/frase marca apenas palavras exatas (ex.: "medida" nunca marca "da")', () => {
    const statement = 'A medida da banca não altera a medida provisória da norma.';
    const tokens = tokenizeStatement(statement);

    const updated = applySelectedTextMarkup(statement, {}, 'medida', 'mark');
    const markedWords = tokens
      .filter((t) => updated[t.index] === 'mark')
      .map((t) => t.text);

    expect(markedWords).toEqual(['medida', 'medida']);
    // Garante que preposições "da" não foram grifadas por substring
    const daTokens = tokens.filter((t) => t.text === 'da');
    expect(daTokens.length).toBeGreaterThan(0);
    expect(daTokens.every((t) => updated[t.index] === undefined)).toBe(true);
  });

  it('2. seleção de frase multi-palavra marca somente o trecho contínuo e alterna ao clicar novamente', () => {
    const statement = 'Segundo a lei, o prazo legal é improrrogável e o prazo comum varia.';
    const tokens = tokenizeStatement(statement);

    const marked = applySelectedTextMarkup(statement, {}, 'prazo legal', 'strike');
    const struckWords = tokens
      .filter((t) => marked[t.index] === 'strike')
      .map((t) => t.text);

    expect(struckWords).toEqual(['prazo', 'legal']);

    // Repetir a mesma seleção desmarca (toggle)
    const unmarked = applySelectedTextMarkup(statement, marked, 'prazo legal', 'strike');
    expect(Object.keys(unmarked)).toHaveLength(0);
  });

  it('3. modo caneta (toque por índice de palavra) alterna Grifar, Riscar e limpeza individual', () => {
    const statement = 'Direito Administrativo exige legalidade estrita.';
    const tokens = tokenizeStatement(statement);
    const wordIdx = tokens.find((t) => t.text === 'legalidade')!.index;

    const s1 = toggleWordMarkup({}, wordIdx, 'mark');
    expect(s1[wordIdx]).toBe('mark');

    const s2 = toggleWordMarkup(s1, wordIdx, 'strike');
    expect(s2[wordIdx]).toBe('strike');

    const s3 = toggleWordMarkup(s2, wordIdx, 'strike');
    expect(s3[wordIdx]).toBeUndefined();

    const batch = applyTokenIndicesMarkup({}, [0, 2], 'mark');
    expect(batch[0]).toBe('mark');
    expect(batch[2]).toBe('mark');
  });

  it('4. QuizSimulator e QuizZenModeOverlay renderizam os controles Grifar, Riscar e Riscar alternativa', () => {
    const html = renderToStaticMarkup(
      <QuizSimulator
        onAddFlashcard={vi.fn()}
        onRecordAttempt={vi.fn()}
        metrics={{
          totalAnswered: 0,
          totalCorrect: 0,
          globalAccuracy: 0,
          probabilityOfPassing: 50,
          streakDays: 0,
          hoursStudiedWeek: 0,
          errorDistribution: {
            pegadinha_banca: 0,
            lacuna_teorica: 0,
            leitura_apressada: 0,
            curva_esquecimento: 0,
          },
          subjectAccuracy: [],
        }}
        userPlan="pro"
      />
    );

    expect(html).toContain('Grifar');
    expect(html).toContain('Riscar');
    expect(html).toContain('data-token-index=');
    expect(html).toContain('aria-label="Riscar alternativa"');

    const sampleQ = ALL_OFFICIAL_QUESTIONS[0];
    const zenHtml = renderToStaticMarkup(
      <QuizZenModeOverlay
        currentQuestion={sampleQ}
        currentIndex={0}
        totalQuestions={1}
        timeSpentSeconds={12}
        selectedOptionId={null}
        setSelectedOptionId={vi.fn()}
        isAnswered={false}
        zenFlashcardSaved={false}
        setZenFlashcardSaved={vi.fn()}
        onCloseZenMode={vi.fn()}
        onConfirmAnswer={vi.fn()}
        onNext={vi.fn()}
        onAddFlashcard={vi.fn()}
        formatTimer={(s) => `${s}s`}
        wordMarkups={{ 0: 'mark', 2: 'strike' }}
        activeBrushMode="mark"
        onSelectBrushOrHighlight={vi.fn()}
        onToggleWordMarkup={vi.fn()}
        onClearMarkups={vi.fn()}
      />
    );

    expect(zenHtml).toContain('Grifando ✓');
    expect(zenHtml).toContain('Limpar');
    expect(zenHtml).toContain('<mark');
    expect(zenHtml).toContain('line-through');
  });
});
