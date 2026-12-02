import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';
import { PlanIcon, PLAN_VISUAL_META } from '@/components/pricing/PlanIcon';
import {
  GuardianCinematicStage,
  GuardianThumbDock,
} from '@/components/GuardianCinematicStage';
import { UserOnboardingModal } from '@/components/UserOnboardingModal';
import { GUARDIAN_ANIMALS } from '@/lib/guardianAnimals';
import type { SubscriptionPlan } from '@/lib/types';

vi.mock('@/lib/analytics', () => ({
  analytics: { track: vi.fn() },
}));

vi.mock('@/lib/abTesting', () => ({
  useExperiment: () => ({ variant: 'control' }),
}));

vi.mock('@/lib/authIdentity', () => ({
  getRealAuthUser: () => null,
}));

describe('PlanIcon — Ícones exclusivos por plano', () => {
  const ALL_PLANS: SubscriptionPlan[] = ['aspirante', 'lancamento', 'pro', 'elite', 'black'];

  it('renderiza um emblema SVG distinto e protegido contra inversão de cor para cada um dos 5 planos', () => {
    const renderedSvgs = new Set<string>();

    ALL_PLANS.forEach((plan) => {
      const html = renderToStaticMarkup(<PlanIcon plan={plan} size="md" />);
      expect(html).toContain(`data-plan-icon="${plan}"`);
      expect(html).toContain('preserve-dark');
      expect(html).toContain('plan-icon-svg');
      expect(html).toContain(PLAN_VISUAL_META[plan].label);

      const svgMatch = html.match(/<svg[\s\S]*<\/svg>/);
      expect(svgMatch).toBeTruthy();

      const normalizedSvg = (svgMatch?.[0] || '')
        .replace(/id="[^"]+"/g, 'id="x"')
        .replace(/url\(#[^)]+\)/g, 'url(#x)')
        .replace(/aria-label="[^"]+"/g, '');
      renderedSvgs.add(normalizedSvg);
    });

    expect(renderedSvgs.size).toBe(ALL_PLANS.length);
  });

  it('suporta a variante icon sem container de badge', () => {
    const html = renderToStaticMarkup(<PlanIcon plan="black" variant="icon" size="sm" />);
    expect(html.startsWith('<span')).toBe(true);
    expect(html).toContain('data-plan-icon="black"');
    expect(html).toContain('plan-icon-svg');
  });
});

describe('GuardianCinematicStage & GuardianThumbDock — Contraste Obsidian no Modo Claro', () => {
  it('aplica preserve-dark e cores de alto contraste explícitas no palco e dock do guardião', () => {
    const gaviao = GUARDIAN_ANIMALS.find((g) => g.id === 'gaviao')!;
    const html = renderToStaticMarkup(
      <div>
        <GuardianCinematicStage guardian={gaviao} isRecommended targetBanca="Cebraspe" />
        <GuardianThumbDock selectedId="gaviao" recommendedId="gaviao" onSelect={vi.fn()} />
      </div>
    );

    const preserveMatches = html.match(/preserve-dark/g) || [];
    expect(preserveMatches.length).toBeGreaterThanOrEqual(2);
    expect(html).toContain('Gavião Real');
    expect(html).toContain('Radar de Inconsistências');
    expect(html).toContain('Lobo-Guará');
    expect(html).not.toContain('max-w-[58px]');
    expect(html).toContain('#FFFFFF');
    expect(html).toContain('#CBD5E1');
  });
});

describe('UserOnboardingModal — Anamnese sem corte de palavras', () => {
  it('renderiza as descrições das 4 dores por completo sem line-clamp-2', () => {
    localStorage.clear();
    const html = renderToStaticMarkup(
      <UserOnboardingModal isOpen onClose={vi.fn()} onComplete={vi.fn()} theme="light" />
    );

    expect(html).not.toContain('line-clamp-2');
    expect(html).toContain('você perde pontos.');
    expect(html).toContain('nunca conseguir cobrir o edital.');
    expect(html).toContain('nota de corte parece inalcançável.');
    expect(html).toContain('sensação de recomeçar do zero.');
  });
});
