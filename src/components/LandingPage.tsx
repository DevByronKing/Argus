'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { SubscriptionPlan } from '@/lib/types';
import { LandingHero } from './landing/LandingHero';
import { HomeTodayPanel, type HomeTodayPanelProps } from './home/HomeTodayPanel';

/**
 * Seções abaixo da dobra em chunks separados (spec PRD-home-inicio AC-13).
 * SSR mantido para SEO do visitante; o placeholder reserva altura para evitar CLS.
 */
const sectionFallback = (minHeight: number) => {
  const Fallback = () => <div aria-hidden="true" style={{ minHeight }} />;
  Fallback.displayName = 'LandingSectionFallback';
  return Fallback;
};

const LandingModulesGrid = dynamic(() => import('./landing/LandingModulesGrid').then((m) => m.LandingModulesGrid), {
  loading: sectionFallback(900),
});
const LandingLeadMagnet = dynamic(() => import('./landing/LandingLeadMagnet').then((m) => m.LandingLeadMagnet), {
  loading: sectionFallback(600),
});
const LandingMethodology = dynamic(() => import('./landing/LandingMethodology').then((m) => m.LandingMethodology), {
  loading: sectionFallback(500),
});
const LandingFeatures = dynamic(() => import('./landing/LandingFeatures').then((m) => m.LandingFeatures), {
  loading: sectionFallback(600),
});
const LandingPsychometrics = dynamic(() => import('./landing/LandingPsychometrics').then((m) => m.LandingPsychometrics), {
  loading: sectionFallback(600),
});
const LandingPricing = dynamic(() => import('./landing/LandingPricing').then((m) => m.LandingPricing), {
  loading: sectionFallback(900),
});
const LandingFooter = dynamic(() => import('./landing/LandingFooter').then((m) => m.LandingFooter), {
  loading: sectionFallback(300),
});

interface LandingPageProps {
  onStartEdital: () => void;
  onStartDiscursivas?: () => void;
  onOpenPricing: () => void;
  onSelectPlan: (plan: SubscriptionPlan) => void;
  onOpenPsychometrics?: () => void;
  onNavigateTab?: (tab: string) => void;
  onOpenFlashChallenge?: () => void;
  /** Quando presente, o aluno está logado (pós-hidratação) e vê o painel "Hoje" no lugar do marketing. */
  homePanel?: HomeTodayPanelProps | null;
}

/** Envolve seções abaixo da dobra com `content-visibility: auto` (AC-14). */
const Deferred: React.FC<{ children: React.ReactNode; intrinsic?: number }> = ({ children, intrinsic = 800 }) => (
  <div className="cv-auto" style={{ containIntrinsicSize: `auto ${intrinsic}px` }}>
    {children}
  </div>
);

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartEdital,
  onStartDiscursivas,
  onOpenPricing,
  onSelectPlan,
  onOpenPsychometrics,
  onNavigateTab,
  onOpenFlashChallenge,
  homePanel,
}) => {
  if (homePanel) {
    return (
      <div className="min-h-screen overflow-x-clip">
        <HomeTodayPanel {...homePanel} />

        <Deferred intrinsic={900}>
          <LandingModulesGrid
            onStartEdital={onStartEdital}
            onNavigateTab={onNavigateTab}
            onStartDiscursivas={onStartDiscursivas}
          />
        </Deferred>

        {homePanel.plan === 'aspirante' && (
          <Deferred intrinsic={900}>
            <LandingPricing onSelectPlan={onSelectPlan} onOpenPricing={onOpenPricing} />
          </Deferred>
        )}

        <LandingFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip">
      <LandingHero
        onStartEdital={onStartEdital}
        onOpenPricing={onOpenPricing}
        onNavigateTab={onNavigateTab}
        onStartDiscursivas={onStartDiscursivas}
        onOpenFlashChallenge={onOpenFlashChallenge}
      />

      <Deferred intrinsic={900}>
        <LandingModulesGrid
          onStartEdital={onStartEdital}
          onNavigateTab={onNavigateTab}
          onStartDiscursivas={onStartDiscursivas}
        />
      </Deferred>

      <Deferred intrinsic={600}>
        <LandingLeadMagnet onStartEdital={onStartEdital} />
      </Deferred>

      <Deferred intrinsic={500}>
        <LandingMethodology />
      </Deferred>

      <Deferred intrinsic={600}>
        <LandingFeatures onStartEdital={onStartEdital} onStartDiscursivas={onStartDiscursivas} />
      </Deferred>

      <Deferred intrinsic={600}>
        <LandingPsychometrics onOpenPsychometrics={onOpenPsychometrics} onStartEdital={onStartEdital} />
      </Deferred>

      {/* Planos fora do content-visibility: o Hero faz scrollIntoView em #pricing */}
      <LandingPricing onSelectPlan={onSelectPlan} onOpenPricing={onOpenPricing} />

      <LandingFooter />
    </div>
  );
};
