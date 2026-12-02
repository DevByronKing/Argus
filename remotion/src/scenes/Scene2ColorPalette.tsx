import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ARGUS_TOKENS, MANIFESTO_PALETTE_BANDS } from '../brand/loadBrandSource';
import { FONT_MONO, FONT_SANS } from '../brand/fontFamily';

export const Scene2ColorPalette: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerOpacity = interpolate(frame, [0.15 * fps, 0.7 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const sceneOutX = interpolate(frame, [4.05 * fps, 4.5 * fps], [0, -1080], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ARGUS_TOKENS.dark.surfaceBg,
        fontFamily: FONT_SANS,
        flexDirection: 'column',
        transform: `translateX(${sceneOutX}px)`,
      }}
    >
      {MANIFESTO_PALETTE_BANDS.map((band, idx) => {
        const delayFrames = Math.round(idx * 0.34 * fps);
        const slideProgress = spring({
          frame: frame - delayFrames,
          fps,
          config: {
            damping: 22,
            stiffness: 115,
            mass: 0.9,
          },
        });

        const translateX = interpolate(slideProgress, [0, 1], [idx % 2 === 0 ? -1080 : 1080, 0]);
        const textProgress = interpolate(
          frame,
          [delayFrames + 0.35 * fps, delayFrames + 0.85 * fps],
          [0, 1],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          }
        );

        return (
          <div
            key={band.id}
            style={{
              flex: 1,
              width: '100%',
              backgroundColor: band.hex,
              color: band.textColor,
              transform: `translateX(${translateX}px)`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '44px 72px',
              borderTop:
                idx === 0 ? 'none' : '1px solid rgba(255, 255, 255, 0.12)',
              boxSizing: 'border-box',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Topo discreto com o token CSS e índice */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                opacity: headerOpacity * textProgress,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  fontWeight: 500,
                  letterSpacing: '0.08em',
                  opacity: 0.78,
                }}
              >
                0{idx + 1} • {band.tokenName}
              </span>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '8px 16px',
                  borderRadius: 9999,
                  backgroundColor: 'rgba(8, 12, 20, 0.18)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                }}
              >
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 9999,
                    backgroundColor: band.secondaryHex,
                    display: 'inline-block',
                  }}
                />
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 17,
                    fontWeight: 600,
                  }}
                >
                  {band.secondaryHex}
                </span>
              </div>
            </div>

            {/* Rótulo minimalista + HEX real */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                transform: `translateY(${(1 - textProgress) * 26}px)`,
                opacity: textProgress,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    opacity: 0.72,
                    marginBottom: 8,
                  }}
                >
                  {band.descriptor}
                </div>
                <div
                  style={{
                    fontSize: 74,
                    fontWeight: ARGUS_TOKENS.typography.weightBlack,
                    letterSpacing: ARGUS_TOKENS.typography.trackingTight,
                    lineHeight: 1.02,
                  }}
                >
                  {band.label}
                </div>
              </div>

              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 46,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  opacity: 0.96,
                }}
              >
                {band.hex.toUpperCase()}
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
