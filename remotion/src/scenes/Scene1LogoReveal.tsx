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
  GoogleAIEngineBadge,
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
          marginTop: 34,
          opacity: badgeIn,
          transform: `scale(${0.92 + badgeIn * 0.08}) scale(1.35)`,
        }}
      >
        <GoogleAIEngineBadge variant="hero" />
      </div>
    </AbsoluteFill>
  );
};
