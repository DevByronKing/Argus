import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ARGUS_TOKENS, BRAND_MANIFESTO } from '../brand/loadBrandSource';
import { FONT_MONO, FONT_SANS } from '../brand/fontFamily';
import { VectorBrandLogoReveal } from '../components/VectorBrandLogoReveal';

export const Scene1LogoReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  const gridOpacity = interpolate(frame, [0, 1.5 * fps], [0, 0.22], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const lockupScale = interpolate(frame, [0, 6.2 * fps, 8 * fps], [0.92, 1, 1.02], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const wordmarkOpacity = interpolate(frame, [5.1 * fps, 6.2 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const wordmarkY = interpolate(frame, [5.1 * fps, 6.2 * fps], [28, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const manifestoOpacity = interpolate(frame, [6.0 * fps, 7.1 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const exitOpacity = interpolate(frame, [7.55 * fps, 8.0 * fps], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ARGUS_TOKENS.dark.surfaceBg,
        color: ARGUS_TOKENS.dark.textPrimary,
        fontFamily: FONT_SANS,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        opacity: exitOpacity,
      }}
    >
      {/* Malha arquitetônica discreta */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: gridOpacity,
          backgroundImage: `linear-gradient(to right, ${ARGUS_TOKENS.dark.borderSubtle} 1px, transparent 1px), linear-gradient(to bottom, ${ARGUS_TOKENS.dark.borderSubtle} 1px, transparent 1px)`,
          backgroundSize: '90px 90px',
          maskImage:
            'radial-gradient(circle at 50% 48%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.2) 55%, transparent 80%)',
        }}
      />

      {/* Guia circular sutil de precisão */}
      <div
        style={{
          position: 'absolute',
          width: 680,
          height: 680,
          borderRadius: 9999,
          border: `1px solid rgba(129, 140, 248, ${0.18 * gridOpacity * 4})`,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${lockupScale})`,
          padding: '0 72px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 18,
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            color: ARGUS_TOKENS.dark.textMuted,
            marginBottom: 42,
            opacity: interpolate(frame, [0.4 * fps, 1.4 * fps], [0, 0.85], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          SISTEMA DE IDENTIDADE • V4
        </div>

        <VectorBrandLogoReveal frame={frame} fps={fps} size={320} />

        <div
          style={{
            marginTop: 52,
            opacity: wordmarkOpacity,
            transform: `translateY(${wordmarkY}px)`,
            fontSize: 82,
            fontWeight: ARGUS_TOKENS.typography.weightBlack,
            letterSpacing: '0.28em',
            paddingLeft: '0.28em',
            color: ARGUS_TOKENS.dark.textPrimary,
            lineHeight: 1,
          }}
        >
          ARGUS
        </div>

        <div
          style={{
            marginTop: 28,
            maxWidth: 760,
            opacity: manifestoOpacity,
            fontSize: 28,
            fontWeight: ARGUS_TOKENS.typography.weightMedium,
            lineHeight: 1.45,
            color: ARGUS_TOKENS.dark.textMuted,
            letterSpacing: '-0.01em',
          }}
        >
          {BRAND_MANIFESTO.positioningQuote}
        </div>
      </div>
    </AbsoluteFill>
  );
};
