import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextRequest } from 'next/server';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TRAP_QUESTIONS } from '@/components/landing/LandingHero';
import { ALL_OFFICIAL_QUESTIONS } from '@/lib/questions';
import { MOCK_QUESTIONS, INITIAL_METRICS } from '@/lib/mockData';
import { DEFAULT_STUDENT_PROFILE } from '@/lib/guardianAnimals';
import { clearQuestionsCatalogCache } from '@/lib/questionsCache';
import * as supabaseModule from '@/lib/supabase';
import { GET as questionsGet } from '@/app/api/questions/route';
import { StudentProfileModal } from '@/components/StudentProfileModal';
import { buildNavTabs } from '@/components/navbar/navbarConfig';

vi.mock('@/lib/analytics', () => ({
  analytics: { track: vi.fn() },
}));

const TRUE_FALSE_BANCAS = new Set(['CEBRASPE', 'QUADRIX']);
const MULTIPLE_CHOICE_BANCAS = new Set([
  'FGV',
  'FCC',
  'VUNESP',
  'CESGRANRIO',
  'IBFC',
  'INSTITUTO AOCP',
]);
const isCertoErrado = (text: string) => /^(certo|errado)$/i.test(text.trim());

describe('Formato das questões por banca (múltipla escolha vs. Certo/Errado)', () => {
  beforeEach(() => {
    clearQuestionsCatalogCache();
    vi.restoreAllMocks();
  });

  it('demo da landing: bancas de múltipla escolha exibem 5 alternativas, nunca Certo/Errado', () => {
    for (const q of TRAP_QUESTIONS) {
      const correctCount = q.options.filter((o) => o.isCorrect).length;
      expect(correctCount, q.id).toBe(1);

      if (TRUE_FALSE_BANCAS.has(q.banca.toUpperCase())) {
        expect(q.options.map((o) => o.label), q.id).toEqual(['Certo', 'Errado']);
      } else {
        expect(q.options.length, q.id).toBe(5);
        expect(q.options.some((o) => isCertoErrado(o.label)), q.id).toBe(false);
      }
    }
  });

  it('banco oficial: questões multipla_escolha nunca trazem opções CERTO/ERRADO', () => {
    for (const q of ALL_OFFICIAL_QUESTIONS) {
      if (q.format === 'multipla_escolha') {
        expect(q.options.length, q.id).toBeGreaterThanOrEqual(4);
        expect(q.options.some((o) => isCertoErrado(o.text)), q.id).toBe(false);
      } else {
        expect(q.options.length, q.id).toBe(2);
      }
    }
  });

  it('MOCK_QUESTIONS: todas as bancas de múltipla escolha possuem >= 4 alternativas e nunca Certo/Errado', () => {
    for (const q of MOCK_QUESTIONS) {
      if (MULTIPLE_CHOICE_BANCAS.has(q.banca.toUpperCase())) {
        expect(q.options.length, q.id).toBeGreaterThanOrEqual(4);
        expect(q.options.some((o) => isCertoErrado(o.text)), q.id).toBe(false);
      }
    }
  });

  it('GET /api/questions sem parâmetro limit retorna todas as 8 bancas (incluindo múltipla escolha)', async () => {
    vi.spyOn(supabaseModule, 'isSupabaseConfigured').mockReturnValue(false);
    const res = await questionsGet(new NextRequest('http://localhost/api/questions'));
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.count).toBeGreaterThan(1000);

    const returnedBancas = new Set(
      (json.questions as Array<{ banca: string }>).map((q) => q.banca.toUpperCase())
    );
    for (const banca of MULTIPLE_CHOICE_BANCAS) {
      expect(returnedBancas.has(banca), banca).toBe(true);
    }
    expect(returnedBancas.has('CEBRASPE')).toBe(true);
    expect(returnedBancas.has('QUADRIX')).toBe(true);
  });

  it('StudentProfileModal na aba Progressão Tática renderiza GuardianTacticalProgression completo', () => {
    const html = renderToStaticMarkup(
      React.createElement(StudentProfileModal, {
        isOpen: true,
        onClose: vi.fn(),
        profile: DEFAULT_STUDENT_PROFILE,
        onSaveProfile: vi.fn(),
        userPlan: 'aspirante',
        metrics: INITIAL_METRICS,
        mistakes: [],
        flashcards: [],
        initialSubTab: 'progressao',
      })
    );

    expect(html).toContain('Créditos de Precisão');
    expect(html).toContain('Recruta Tático');
    expect(html).toContain('Estrategista da Banca');
    expect(html).toContain('Mestre da Posse');
    expect(html).toContain('Escudo de Ofensiva 48h');
    expect(html).toContain('Simulado Relâmpago Calibrado');
    expect(html).toContain('+1 Correção Extra de Discursiva');
    expect(html).toContain('Moldura Obsidian de Elite');
  });

  it('buildNavTabs expõe progressao na categoria Evolução para navegação direta', () => {
    const tabs = buildNavTabs(0);
    const progressaoTab = tabs.find((t) => t.id === 'progressao');
    expect(progressaoTab).toBeDefined();
    expect(progressaoTab?.category).toBe('Evolução');
  });
});

