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

export const Scene6OfficialClosing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  const zoomIn = interpolate(frame, [0, 1.1 * fps], [0.78, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const fadeIn = interpolate(frame, [0, 0.35 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const igCardSpring = spring({
    frame: frame - Math.round(0.65 * fps),
    fps,
    config: { damping: 20, stiffness: 140 },
  });

  const pulse = 1 + Math.sin((frame / fps) * Math.PI * 1.2) * 0.03;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#080C14',
        backgroundImage:
          'radial-gradient(circle at 50% 38%, rgba(56,189,248,0.2) 0%, rgba(67,56,202,0.16) 42%, #080C14 76%)',
        color: ARGUS_TOKENS.dark.textPrimary,
        fontFamily: FONT_SANS,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 76px',
        textAlign: 'center',
        opacity: fadeIn,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${zoomIn})`,
          width: '100%',
        }}
      >
        <div style={{ transform: `scale(${pulse})` }}>
          <BrandLogo size={236} showGlow />
        </div>

        <div
          style={{
            marginTop: 42,
            fontSize: 80,
            fontWeight: 900,
            letterSpacing: '0.2em',
            paddingLeft: '0.2em',
            color: '#FFFFFF',
            lineHeight: 1,
          }}
        >
          ARGUS
        </div>

        <div
          style={{
            marginTop: 18,
            fontSize: 28,
            fontWeight: 700,
            color: '#94A3B8',
            letterSpacing: '-0.01em',
          }}
        >
          {BRAND_MANIFESTO.systemTitle}
        </div>

        <div
          style={{
            marginTop: 28,
            fontSize: 40,
            fontWeight: 800,
            color: '#F8FAFB',
            letterSpacing: '-0.02em',
            lineHeight: 1.25,
          }}
        >
          {BRAND_MANIFESTO.closingTagline}
        </div>

        {/* Card Oficial do Instagram @argus_education em Alto Destaque */}
        <div
          style={{
            marginTop: 56,
            opacity: igCardSpring,
            transform: `translateY(${(1 - igCardSpring) * 32}px) scale(${0.92 + igCardSpring * 0.08})`,
            padding: '24px 44px',
            borderRadius: 9999,
            backgroundColor: 'rgba(17, 24, 39, 0.95)',
            border: '2px solid rgba(56, 189, 248, 0.6)',
            boxShadow: '0 20px 60px rgba(56, 189, 248, 0.22)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 22,
          }}
        >
          {/* Ícone Vetorial Oficial do Instagram */}
          <div
            style={{
              width: 62,
              height: 62,
              borderRadius: 18,
              background:
                'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          </div>

          <div style={{ textAlign: 'left' }}>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: '#38BDF8',
                textTransform: 'uppercase',
              }}
            >
              SIGA NO INSTAGRAM
            </div>
            <div
              style={{
                fontSize: 40,
                fontWeight: 900,
                color: '#FFFFFF',
                letterSpacing: '-0.02em',
                lineHeight: 1.15,
              }}
            >
              {BRAND_MANIFESTO.instagramHandle}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
