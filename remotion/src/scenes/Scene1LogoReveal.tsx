import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  ARGUS_TOKENS,
  BRAND_MANIFESTO,
} from '../brand/loadBrandSource';
import { FONT_SANS } from '../brand/fontFamily';
import { VectorBrandLogoReveal } from '../components/VectorBrandLogoReveal';

export const Scene1LogoReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const textIn = spring({
    frame: frame - Math.round(0.95 * fps),
    fps,
    config: { damping: 22, stiffness: 150 },
  });

  const badgeIn = spring({
    frame: frame - Math.round(1.35 * fps),
    fps,
    config: { damping: 22, stiffness: 150 },
  });

  const exitOpacity = interpolate(frame, [2.48 * fps, 2.8 * fps], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#080C14',
        backgroundImage:
          'radial-gradient(circle at 50% 42%, rgba(56,189,248,0.16) 0%, rgba(67,56,202,0.12) 38%, #080C14 75%)',
        color: ARGUS_TOKENS.dark.textPrimary,
        fontFamily: FONT_SANS,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 72px',
        textAlign: 'center',
        opacity: exitOpacity,
      }}
    >
      <VectorBrandLogoReveal frame={frame} fps={fps} size={276} />

      <div
        style={{
          marginTop: 42,
          opacity: textIn,
          transform: `translateY(${(1 - textIn) * 24}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <div
          style={{
            fontSize: 80,
            fontWeight: 900,
            letterSpacing: '0.22em',
            paddingLeft: '0.22em',
            color: '#FFFFFF',
            lineHeight: 1,
          }}
        >
          ARGUS
        </div>

        <div
          style={{
            fontSize: 30,
            fontWeight: 700,
            color: '#E2E8F0',
            letterSpacing: '-0.015em',
            maxWidth: 820,
            lineHeight: 1.32,
          }}
        >
          {BRAND_MANIFESTO.positioningQuote}
        </div>
      </div>

      <div
        style={{
          marginTop: 42,
          opacity: badgeIn,
          transform: `translateY(${(1 - badgeIn) * 18}px) scale(${0.94 + badgeIn * 0.06})`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 16,
          padding: '14px 28px',
          borderRadius: 9999,
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          border: '1.5px solid rgba(56, 189, 248, 0.32)',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.45)',
        }}
      >
        <span style={{ fontSize: 18, fontWeight: 600, color: '#CBD5E1' }}>
          Powered by <strong style={{ color: '#FFFFFF', fontWeight: 800 }}>Google AI Engine</strong>
        </span>
        <span style={{ width: 1.5, height: 20, backgroundColor: 'rgba(148, 163, 184, 0.35)' }} />
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 18,
            fontWeight: 800,
            color: '#38BDF8',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <rect x="9" y="9" width="6" height="6" />
            <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
          </svg>
          Argus Neural • Gemini 4 Hydrogen
        </span>
      </div>
    </AbsoluteFill>
  );
};
