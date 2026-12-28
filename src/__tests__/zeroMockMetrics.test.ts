// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { INITIAL_EXAMS, INITIAL_METRICS } from '@/lib/examsCatalog';
import { INITIAL_ACHIEVEMENTS, INITIAL_DAILY_MISSIONS } from '@/lib/mockData';
import { generateSyllabusByArea } from '@/components/edital-parser/editalSyllabusGenerator';
import { StudentAchievements } from '@/components/StudentAchievements';
import { RetentionFunnelDashboard } from '@/components/RetentionFunnelDashboard';

describe('Métricas, indicadores e dados mockados zerados no acesso inicial', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('INITIAL_METRICS inicia com todos os indicadores do usuário zerados', () => {
    expect(INITIAL_METRICS.totalAnswered).toBe(0);
    expect(INITIAL_METRICS.totalCorrect).toBe(0);
    expect(INITIAL_METRICS.globalAccuracy).toBe(0);
    expect(INITIAL_METRICS.streakDays).toBe(0);
    expect(INITIAL_METRICS.probabilityOfPassing).toBe(0);

    Object.values(INITIAL_METRICS.errorDistribution).forEach((val) => {
      expect(val).toBe(0);
    });

    INITIAL_METRICS.bancaAlignment.forEach((b) => {
      expect(b.userProficiency).toBe(0);
    });
  });

  it('todos os tópicos de todos os editais em INITIAL_EXAMS iniciam com 0% e Não Estudado', () => {
    expect(INITIAL_EXAMS.length).toBeGreaterThan(0);
    for (const exam of INITIAL_EXAMS) {
      for (const subject of exam.subjects) {
        for (const topic of subject.topics) {
          expect(topic.accuracyRate).toBe(0);
          expect(topic.status).toBe('Não Estudado');
        }
      }
    }
  });

  it('generateSyllabusByArea retorna tópicos zerados para policial, fiscal, tribunal e geral', () => {
    const cases = [
      ['Polícia Federal - Agente', 'Agente', ''],
      ['Receita Federal Auditor', 'Auditor', ''],
      ['TJSP Tribunal de Justiça', 'Analista', ''],
      ['Prefeitura Municipal', 'Assistente Administrativo', ''],
    ] as const;

    for (const [title, role, rawText] of cases) {
      const subjects = generateSyllabusByArea(title, role, rawText);
      expect(subjects.length).toBeGreaterThan(0);
      for (const sub of subjects) {
        for (const topic of sub.topics) {
          expect(topic.accuracyRate).toBe(0);
          expect(topic.status).toBe('Não Estudado');
        }
      }
    }
  });

  it('INITIAL_ACHIEVEMENTS e INITIAL_DAILY_MISSIONS iniciam totalmente zeradas e bloqueadas', () => {
    for (const ach of INITIAL_ACHIEVEMENTS) {
      expect(ach.unlocked).toBe(false);
      expect(ach.progress).toBe(0);
      expect(ach.currentValue).toBe(0);
    }
    for (const mission of INITIAL_DAILY_MISSIONS) {
      expect(mission.completed).toBe(false);
      expect(mission.current).toBe(0);
    }
  });

  it('StudentAchievements renderiza 0 XP e NÍVEL 1 sem dados mockados', () => {
    const html = renderToStaticMarkup(
      React.createElement(StudentAchievements, {
        metrics: INITIAL_METRICS,
        selectedExam: INITIAL_EXAMS[0],
        onGoToSimulator: () => {},
      })
    );

    expect(html).toContain('0 XP');
    expect(html).toContain('NÍVEL 1');
    expect(html).not.toContain('2450');
    expect(html).toContain('INICIANDO');
  });

  it('RetentionFunnelDashboard renderiza todos os KPIs e ocorrências zerados sem localStorage prévio', () => {
    const html = renderToStaticMarkup(React.createElement(RetentionFunnelDashboard));

    expect(html).not.toContain('68.4%');
    expect(html).not.toContain('74.2%');
    expect(html).not.toContain('+68');
    expect(html).not.toContain('28 min');
    expect(html).not.toContain('142');
    expect(html).not.toContain('890');
    expect(html).toContain('Sem coorte ativa');
    expect(html).toContain('0 min');
    expect(html).toContain('Baseado em 0 avaliações de usuários');
  });
});
