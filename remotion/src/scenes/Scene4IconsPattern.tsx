import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ARGUS_TOKENS } from '../brand/loadBrandSource';
import { FONT_MONO, FONT_SANS } from '../brand/fontFamily';
import { BRAND_ICON_SPECS, MinimalBrandIcon } from '../components/MinimalIcons';

export const Scene4IconsPattern: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  // Fase A [0 - 2.16s]: alterna 6 ícones no centro (0.36s cada)
  // Fase B [2.16s - 3.8s]: expande para grid 3x4 (12 cards)
  // Fase C [3.8s - 5.6s]: multiplica em pattern contínuo com transição em onda
  const gridPhaseStart = Math.round(2.16 * fps);
  const patternPhaseStart = Math.round(3.8 * fps);

  const inSoloPhase = frame < gridPhaseStart;
  const soloFramesPerIcon = Math.max(1, Math.floor(gridPhaseStart / BRAND_ICON_SPECS.length));
  const soloIndex = Math.min(
    BRAND_ICON_SPECS.length - 1,
    Math.floor(frame / soloFramesPerIcon)
  );
  const localSoloFrame = frame - soloIndex * soloFramesPerIcon;

  const soloSpring = spring({
    frame: localSoloFrame,
    fps,
    config: { damping: 16, stiffness: 190 },
  });

  const soloOpacity = interpolate(
    frame,
    [gridPhaseStart - 0.22 * fps, gridPhaseStart],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const gridExpandProgress = interpolate(
    frame,
    [gridPhaseStart - 0.1 * fps, gridPhaseStart + 0.5 * fps],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease }
  );

  const patternMorph = interpolate(
    frame,
    [patternPhaseStart, patternPhaseStart + 0.75 * fps],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease }
  );

  const grid3x4Opacity = interpolate(
    frame,
    [patternPhaseStart, patternPhaseStart + 0.4 * fps],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const exitOpacity = interpolate(frame, [5.2 * fps, 5.6 * fps], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  // 12 células para o grid 3x4
  const gridCells = Array.from({ length: 12 }, (_, idx) => ({
    idx,
    spec: BRAND_ICON_SPECS[idx % BRAND_ICON_SPECS.length],
    col: idx % 3,
    row: Math.floor(idx / 3),
  }));

  // Pattern contínuo 6 colunas x 10 linhas (60 nós)
  const patternCols = 6;
  const patternRows = 10;
  const patternNodes = Array.from({ length: patternCols * patternRows }, (_, idx) => {
    const col = idx % patternCols;
    const row = Math.floor(idx / patternCols);
    return {
      idx,
      col,
      row,
      spec: BRAND_ICON_SPECS[(col + row) % BRAND_ICON_SPECS.length],
    };
  });

  const activeSpec = BRAND_ICON_SPECS[soloIndex];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ARGUS_TOKENS.dark.surfaceBg,
        color: ARGUS_TOKENS.dark.textPrimary,
        fontFamily: FONT_SANS,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        opacity: exitOpacity,
      }}
    >
      {/* Fase A: 6 Ícones Minimalistas no Centro */}
      {inSoloPhase || soloOpacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: soloOpacity,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              letterSpacing: '0.2em',
              color: ARGUS_TOKENS.dark.textMuted,
              marginBottom: 48,
            }}
          >
            ICONOGRAFIA GEOMÉTRICA • 0{soloIndex + 1}/06
          </div>

          <div
            style={{
              width: 300,
              height: 300,
              borderRadius: 64,
              backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
              border: `1.5px solid rgba(129, 140, 248, 0.35)`,
              boxShadow: '0 24px 70px rgba(8, 12, 20, 0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${0.82 + soloSpring * 0.18})`,
            }}
          >
            <MinimalBrandIcon
              kind={activeSpec.kind}
              size={146}
              color={ARGUS_TOKENS.dark.textPrimary}
              accentColor={
                soloIndex % 2 === 0 ? '#38BDF8' : ARGUS_TOKENS.dark.brandAccent
              }
              strokeWidth={1.6}
            />
          </div>

          <div
            style={{
              marginTop: 42,
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: ARGUS_TOKENS.dark.textPrimary,
            }}
          >
            {activeSpec.label}
          </div>
        </div>
      ) : null}

      {/* Fase B: Expansão para Grid 3x4 */}
      {frame >= gridPhaseStart - 5 && grid3x4Opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '180px 84px',
            opacity: gridExpandProgress * grid3x4Opacity,
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 28,
              width: '100%',
            }}
          >
            {gridCells.map(({ idx, spec, col, row }) => {
              const distFromCenter = Math.hypot(col - 1, row - 1.5);
              const cellSpring = spring({
                frame: frame - gridPhaseStart - Math.round(distFromCenter * 3),
                fps,
                config: { damping: 20, stiffness: 150 },
              });
              const accent =
                idx % 3 === 0
                  ? '#38BDF8'
                  : idx % 3 === 1
                    ? ARGUS_TOKENS.dark.brandAccent
                    : ARGUS_TOKENS.dark.brandPrimary;

              return (
                <div
                  key={idx}
                  style={{
                    height: 290,
                    borderRadius: 34,
                    backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
                    border: `1px solid ${ARGUS_TOKENS.dark.borderSubtle}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 18,
                    transform: `scale(${interpolate(cellSpring, [0, 1], [0.45, 1])})`,
                    opacity: cellSpring,
                  }}
                >
                  <MinimalBrandIcon
                    kind={spec.kind}
                    size={84}
                    color={ARGUS_TOKENS.dark.textPrimary}
                    accentColor={accent}
                  />
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 16,
                      letterSpacing: '0.14em',
                      color: ARGUS_TOKENS.dark.textMuted,
                      textTransform: 'uppercase',
                    }}
                  >
                    {spec.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Fase C: Pattern Contínuo em Onda Diagonal */}
      {patternMorph > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: -120,
            display: 'grid',
            gridTemplateColumns: `repeat(${patternCols}, 1fr)`,
            gap: 24,
            padding: 40,
            opacity: patternMorph,
            transform: `scale(${interpolate(patternMorph, [0, 1], [1.28, 1])}) rotate(-6deg)`,
          }}
        >
          {patternNodes.map(({ idx, col, row, spec }) => {
            const wavePhase = (frame - patternPhaseStart) * 0.24 - (col + row) * 0.55;
            const waveHighlight = (Math.sin(wavePhase) + 1) * 0.5;
            const nodeScale = 0.88 + waveHighlight * 0.16;
            const nodeOpacity = 0.22 + waveHighlight * 0.72;
            const accent =
              waveHighlight > 0.68
                ? '#38BDF8'
                : waveHighlight > 0.35
                  ? ARGUS_TOKENS.dark.brandAccent
                  : ARGUS_TOKENS.dark.brandPrimary;

            return (
              <div
                key={idx}
                style={{
                  borderRadius: 28,
                  backgroundColor:
                    waveHighlight > 0.65
                      ? ARGUS_TOKENS.dark.surfaceElevated
                      : ARGUS_TOKENS.dark.surfaceCard,
                  border: `1px solid rgba(129, 140, 248, ${0.12 + waveHighlight * 0.38})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 196,
                  opacity: nodeOpacity,
                  transform: `scale(${nodeScale})`,
                }}
              >
                <MinimalBrandIcon
                  kind={spec.kind}
                  size={66}
                  color={ARGUS_TOKENS.dark.textPrimary}
                  accentColor={accent}
                />
              </div>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
