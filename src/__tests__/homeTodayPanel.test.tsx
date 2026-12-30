import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { HomeTodayPanel, HomeTodayPanelProps } from '@/components/home/HomeTodayPanel';
import { LandingHero } from '@/components/landing/LandingHero';
import { INITIAL_METRICS } from '@/lib/examsCatalog';

vi.mock('@/lib/analytics', () => ({
  analytics: { track: vi.fn() },
}));

const props = (over: Partial<HomeTodayPanelProps> = {}): HomeTodayPanelProps => ({
  profile: { name: 'Ana Lima' },
  metrics: INITIAL_METRICS,
  flashcards: [],
  mistakes: [],
  onboardingCompleted: true,
  exam: { title: 'PF Agente', banca: 'Cebraspe', daysRemaining: 30 },
  plan: 'aspirante',
  onNavigateTab: vi.fn(),
  onOpenOnboarding: vi.fn(),
  onOpenPricing: vi.fn(),
  ...over,
});

describe('HomeTodayPanel & LandingHero (AC-9, AC-11, AC-12)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renderiza exatamente 1 CTA primário (#home-primary-cta) com alvo >= 48px e h1 Ana Lima', () => {
    act(() => {
      root.render(<HomeTodayPanel {...props()} />);
    });

    const primaryCta = container.querySelector('#home-primary-cta');
    expect(primaryCta).not.toBeNull();
    expect(primaryCta?.className).toContain('min-h-[48px]');

    const primaries = container.querySelectorAll('button[class*="bg-[var(--brand-primary)]"]');
    expect(primaries).toHaveLength(1);

    const heading = container.querySelector('h1');
    expect(heading?.textContent).toBe('Ana Lima');
  });

  it('CTA primário navega para a bateria diagnóstica em conta nova', () => {
    const p = props();
    act(() => {
      root.render(<HomeTodayPanel {...p} />);
    });

    const primaryCta = container.querySelector('#home-primary-cta') as HTMLButtonElement | null;
    expect(primaryCta?.textContent).toMatch(/Começar diagnóstico/i);

    act(() => {
      primaryCta?.click();
    });

    expect(p.onNavigateTab).toHaveBeenCalledWith('simulator');
  });

  it('anamnese pendente abre o modal de onboarding sem navegar', () => {
    const p = props({ onboardingCompleted: false });
    act(() => {
      root.render(<HomeTodayPanel {...p} />);
    });

    const primaryCta = container.querySelector('#home-primary-cta') as HTMLButtonElement | null;
    expect(primaryCta?.textContent).toMatch(/Concluir anamnese/i);

    act(() => {
      primaryCta?.click();
    });

    expect(p.onOpenOnboarding).toHaveBeenCalledTimes(1);
    expect(p.onNavigateTab).not.toHaveBeenCalled();
  });

  it('oculta #home-upgrade ("Ver planos") para assinantes', () => {
    act(() => {
      root.render(<HomeTodayPanel {...props({ plan: 'aspirante' })} />);
    });
    expect(container.querySelector('#home-upgrade')?.textContent).toContain('Ver planos');

    act(() => {
      root.render(<HomeTodayPanel {...props({ plan: 'pro' })} />);
    });
    expect(container.querySelector('#home-upgrade')).toBeNull();
  });

  it('LandingHero SSR renderiza CTA primário único, desafio terciário sem from-amber-400 e sem animate-ping', () => {
    const html = renderToStaticMarkup(
      <LandingHero
        onStartEdital={vi.fn()}
        onOpenPricing={vi.fn()}
        onOpenFlashChallenge={vi.fn()}
      />
    );

    expect(html).toContain('id="landing-hero-primary-cta"');
    expect(html).toContain('Desarmar Meu Edital');
    expect(html).toContain('id="landing-hero-flash-challenge"');
    expect(html).not.toContain('from-amber-400');
    expect(html).not.toContain('animate-ping');
  });
});
