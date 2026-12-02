import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ARGUS_TOKENS, BRAND_MANIFESTO, BrandLogo } from '../brand/loadBrandSource';
import { FONT_MONO, FONT_SANS } from '../brand/fontFamily';

export const Scene7Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  // Zoom-in de volta no logo centralizado
  const zoomInScale = interpolate(frame, [0, 1.7 * fps], [0.58, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const fadeIn = interpolate(frame, [0, 0.45 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const signatureProgress = spring({
    frame: frame - Math.round(1.05 * fps),
    fps,
    config: { damping: 24, stiffness: 115 },
  });

  const pulse = 1 + Math.sin((frame / fps) * Math.PI * 0.9) * 0.025;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ARGUS_TOKENS.dark.surfaceBg,
        color: ARGUS_TOKENS.dark.textPrimary,
        fontFamily: FONT_SANS,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        opacity: fadeIn,
      }}
    >
      {/* Brilho radial sutil obsidian/ciano */}
      <div
        style={{
          position: 'absolute',
          width: 780,
          height: 780,
          borderRadius: 9999,
          background:
            'radial-gradient(circle, rgba(56,189,248,0.18) 0%, rgba(67,56,202,0.16) 45%, transparent 72%)',
          filter: 'blur(40px)',
          transform: `scale(${pulse * zoomInScale})`,
        }}
      />

      {/* Anéis concêntricos minimalistas */}
      <div
        style={{
          position: 'absolute',
          width: 560,
          height: 560,
          borderRadius: 9999,
          border: '1px solid rgba(129, 140, 248, 0.22)',
          transform: `scale(${zoomInScale})`,
        }}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 92px',
          transform: `scale(${zoomInScale})`,
        }}
      >
        <BrandLogo size={280} showGlow />

        <div
          style={{
            marginTop: 56,
            opacity: signatureProgress,
            transform: `translateY(${(1 - signatureProgress) * 30}px)`,
            fontSize: 42,
            fontWeight: ARGUS_TOKENS.typography.weightBold,
            letterSpacing: '-0.02em',
            lineHeight: 1.32,
            color: ARGUS_TOKENS.dark.textPrimary,
            maxWidth: 780,
          }}
        >
          {BRAND_MANIFESTO.closingSignature}
        </div>

        <div
          style={{
            marginTop: 32,
            opacity: signatureProgress,
            fontFamily: FONT_MONO,
            fontSize: 18,
            letterSpacing: '0.24em',
            color: '#38BDF8',
          }}
        >
          {BRAND_MANIFESTO.instagramHandle.toUpperCase()} • IDENTIDADE VISUAL
        </div>
      </div>
    </AbsoluteFill>
  );
};
