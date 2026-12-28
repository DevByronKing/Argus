// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { INITIAL_EXAMS, INITIAL_METRICS } from '@/lib/examsCatalog';
import { LandingPricing } from '@/components/landing/LandingPricing';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';
import { SubscriptionManagementTab } from '@/components/SubscriptionManagementTab';

describe('Auditoria Profunda & Enxugamento de UI (Regressões)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('INITIAL_EXAMS não possui datas de prova vencidas em 2026', () => {
    for (const exam of INITIAL_EXAMS) {
      if (exam.examDate) {
        expect(exam.examDate.startsWith('2026-')).toBe(false);
      }
    }
  });

  it('LandingPricing exibe Passe Edital Único apenas uma vez, mantém 12x de R$ 124,75 e 2.600+, sem Previstos 2026', () => {
    const html = renderToStaticMarkup(
      React.createElement(LandingPricing, { onSelectPlan: () => {} })
    );

    const passeMatches = html.match(/Passe Edital Único/g) || [];
    expect(passeMatches.length).toBe(1);
    expect(html).toContain('12x de R$ 124,75 sem juros');
    expect(html).toContain('2.600+');
    expect(html).not.toContain('Previstos 2026');
    expect(html).toContain('Previstos 2027');
  });

  it('AnalyticsDashboard oculta aba Funil & Retenção B2C para alunos e exibe apenas para admin verificado', () => {
    const studentHtml = renderToStaticMarkup(
      React.createElement(AnalyticsDashboard, {
        metrics: INITIAL_METRICS,
        selectedExam: INITIAL_EXAMS[0],
        flashcards: [],
        userPlan: 'pro',
        onReviewFlashcard: () => {},
        onGoToSimulator: () => {},
        isServerVerifiedAdmin: false,
      })
    );
    expect(studentHtml).not.toContain('Funil &amp; Retenção B2C');

    const adminHtml = renderToStaticMarkup(
      React.createElement(AnalyticsDashboard, {
        metrics: INITIAL_METRICS,
        selectedExam: INITIAL_EXAMS[0],
        flashcards: [],
        userPlan: 'pro',
        onReviewFlashcard: () => {},
        onGoToSimulator: () => {},
        isServerVerifiedAdmin: true,
      })
    );
    expect(adminHtml).toContain('Funil &amp; Retenção B2C');
  });

  it('SubscriptionManagementTab exibe Conta Gratuita / Sem Assinatura Ativa para plano aspirante', () => {
    const html = renderToStaticMarkup(
      React.createElement(SubscriptionManagementTab, {
        currentPlan: 'aspirante',
        onUpgradePlan: () => {},
        onOpenPricing: () => {},
        showToast: () => {},
      })
    );

    expect(html).toContain('Conta Gratuita');
    expect(html).toContain('Sem Assinatura Ativa');
    expect(html).not.toContain('Cancelada (Acesso até o fim do ciclo)');
    expect(html).not.toContain('Passe Até a Prova');
  });
});
