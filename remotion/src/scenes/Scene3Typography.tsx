import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ARGUS_TOKENS, BRAND_MANIFESTO } from '../brand/loadBrandSource';
import { FONT_MONO, FONT_SANS } from '../brand/fontFamily';

export const Scene3Typography: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  const weights = [
    { label: 'Regular', weight: ARGUS_TOKENS.typography.weightRegular },
    { label: 'Medium', weight: ARGUS_TOKENS.typography.weightMedium },
    { label: 'Bold', weight: ARGUS_TOKENS.typography.weightBold },
    { label: 'ExtraBold', weight: ARGUS_TOKENS.typography.weightBlack },
  ];

  // Nos primeiros 2.4s alterna os pesos em destaque no "Aa"; depois revela a frase manifesto
  const weightStageFloat = interpolate(frame, [0.2 * fps, 2.5 * fps], [0, 3.4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const activeWeightIdx = Math.min(weights.length - 1, Math.floor(weightStageFloat));
  const currentWeight = weights[activeWeightIdx].weight;

  const specimenScale = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 120 },
  });

  const phaseTwo = interpolate(frame, [2.45 * fps, 3.25 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const aaTranslateY = interpolate(phaseTwo, [0, 1], [0, -310]);
  const aaScale = interpolate(phaseTwo, [0, 1], [1, 0.62]);
  const aaOpacity = interpolate(phaseTwo, [0, 1], [1, 0.14]);
  const pillsOpacity = interpolate(phaseTwo, [0, 0.5], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const phraseProgress1 = interpolate(frame, [2.75 * fps, 3.55 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const phraseProgress2 = interpolate(frame, [3.15 * fps, 3.95 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const exitOpacity = interpolate(frame, [4.55 * fps, 5.0 * fps], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ARGUS_TOKENS.light.surfaceBg,
        color: ARGUS_TOKENS.light.textPrimary,
        fontFamily: FONT_SANS,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 84px',
        opacity: exitOpacity,
      }}
    >
      {/* Réguas sutis de grade tipográfica */}
      <div
        style={{
          position: 'absolute',
          inset: '80px 64px',
          border: `1px solid ${ARGUS_TOKENS.light.borderSubtle}`,
          borderRadius: 36,
          pointerEvents: 'none',
        }}
      />

      {/* Metadados da fonte extraídos de tokens.css */}
      <div
        style={{
          position: 'absolute',
          top: 132,
          left: 112,
          right: 112,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONT_MONO,
          fontSize: 18,
          color: ARGUS_TOKENS.light.textMuted,
        }}
      >
        <span>PLUS JAKARTA SANS</span>
        <span>TRACKING {ARGUS_TOKENS.typography.trackingTight}</span>
      </div>

      {/* Specimen "Aa" com ciclo dos pesos reais de tokens.css */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `translateY(${aaTranslateY}px) scale(${specimenScale * aaScale})`,
          opacity: aaOpacity,
        }}
      >
        <div
          style={{
            fontSize: 340,
            fontWeight: currentWeight,
            lineHeight: 0.92,
            letterSpacing: '-0.04em',
            color: ARGUS_TOKENS.light.textPrimary,
          }}
        >
          Aa
        </div>

        {/* Pílulas de pesos */}
        <div
          style={{
            display: 'flex',
            gap: 14,
            marginTop: 42,
            opacity: pillsOpacity,
          }}
        >
          {weights.map((item, idx) => {
            const isActive = idx === activeWeightIdx;
            return (
              <div
                key={item.weight}
                style={{
                  padding: '10px 18px',
                  borderRadius: 9999,
                  backgroundColor: isActive
                    ? ARGUS_TOKENS.light.brandPrimary
                    : ARGUS_TOKENS.light.surfaceElevated,
                  color: isActive ? '#FFFFFF' : ARGUS_TOKENS.light.textMuted,
                  fontFamily: FONT_MONO,
                  fontSize: 18,
                  fontWeight: 700,
                  border: `1px solid ${
                    isActive
                      ? ARGUS_TOKENS.light.brandPrimary
                      : ARGUS_TOKENS.light.borderSubtle
                  }`,
                }}
              >
                {item.weight} {item.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Frase manifesto centralizada */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 88px',
          marginTop: 96,
        }}
      >
        <div
          style={{
            fontSize: 78,
            fontWeight: ARGUS_TOKENS.typography.weightBlack,
            letterSpacing: ARGUS_TOKENS.typography.trackingTight,
            lineHeight: 1.08,
            color: ARGUS_TOKENS.light.textPrimary,
            opacity: phraseProgress1,
            transform: `translateY(${(1 - phraseProgress1) * 42}px)`,
          }}
        >
          {BRAND_MANIFESTO.typographyPhraseTop}
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 78,
            fontWeight: ARGUS_TOKENS.typography.weightBlack,
            letterSpacing: ARGUS_TOKENS.typography.trackingTight,
            lineHeight: 1.08,
            color: ARGUS_TOKENS.light.brandPrimary,
            opacity: phraseProgress2,
            transform: `translateY(${(1 - phraseProgress2) * 42}px)`,
          }}
        >
          {BRAND_MANIFESTO.typographyPhraseBottom}
        </div>

        <div
          style={{
            marginTop: 44,
            height: 4,
            width: interpolate(phraseProgress2, [0, 1], [0, 140]),
            borderRadius: 9999,
            backgroundColor: ARGUS_TOKENS.light.brandAccent,
            opacity: phraseProgress2,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
