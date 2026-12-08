import React from 'react';
import { ARGUS_TOKENS, BrandLogo } from '../brand/loadBrandSource';
import { FONT_MONO, FONT_SANS } from '../brand/fontFamily';

interface ArgusAppChromeProps {
  activePillar: 'Planejar' | 'Praticar' | 'Evolução' | 'Tutor IA';
  moduleLabel: string;
  examPillText?: string;
  children: React.ReactNode;
}

const PILLARS = ['Início', 'Praticar', 'Conteúdo', 'Planejar', 'Evolução', 'Tutor IA'] as const;

export const ArgusAppChrome: React.FC<ArgusAppChromeProps> = ({
  activePillar,
  moduleLabel,
  examPillText = 'PF / INSS / OAB • 2026',
  children,
}) => {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#080C14',
        backgroundImage:
          'radial-gradient(ellipse 80% 50% at 15% 0%, rgba(37,99,235,0.18) 0%, transparent 60%), radial-gradient(ellipse 70% 50% at 88% 12%, rgba(6,182,212,0.12) 0%, transparent 55%)',
        color: ARGUS_TOKENS.dark.textPrimary,
        fontFamily: FONT_SANS,
        display: 'flex',
        flexDirection: 'column',
        padding: '88px 48px 136px',
        boxSizing: 'border-box',
      }}
    >
      {/* Navbar Real do Argus (fiel a src/components/Navbar.tsx) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 26px',
          borderRadius: 24,
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          marginBottom: 22,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <BrandLogo size={46} showGlow />
          <span
            style={{
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: '-0.02em',
              color: '#FFFFFF',
            }}
          >
            Argus
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {PILLARS.map((p) => {
            const isActive = p === activePillar;
            return (
              <span
                key={p}
                style={{
                  padding: '8px 15px',
                  borderRadius: 14,
                  fontSize: 16,
                  fontWeight: isActive ? 800 : 600,
                  backgroundColor: isActive ? '#2563EB' : 'transparent',
                  color: isActive ? '#FFFFFF' : ARGUS_TOKENS.dark.textMuted,
                }}
              >
                {p}
              </span>
            );
          })}
        </div>
      </div>

      {/* Barra de Contexto Global (fiel a GlobalExamContextBar.tsx) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 24px',
          borderRadius: 18,
          backgroundColor: 'rgba(17, 24, 39, 0.78)',
          border: `1px solid ${ARGUS_TOKENS.dark.borderSubtle}`,
          marginBottom: 28,
        }}
      >
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 16,
            fontWeight: 700,
            color: '#38BDF8',
            letterSpacing: '0.06em',
          }}
        >
          {moduleLabel}
        </span>
        <span
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: ARGUS_TOKENS.dark.textSecondary,
          }}
        >
          {examPillText}
        </span>
      </div>

      {/* Área Principal do Módulo Real */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 0 }}>
        {children}
      </div>
    </div>
  );
};
