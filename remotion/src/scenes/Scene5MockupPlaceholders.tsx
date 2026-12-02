import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ARGUS_TOKENS } from '../brand/loadBrandSource';
import { FONT_MONO, FONT_SANS } from '../brand/fontFamily';

export interface MockupClipSlots {
  slot1?: string;
  slot2?: string;
  slot3?: string;
}

interface Scene5MockupPlaceholdersProps {
  clips?: MockupClipSlots;
}

interface ShowcaseCutProps {
  cutNumber: string;
  caption: string;
  badgeText: string;
  clipSrc?: string;
  isEditorialDesk?: boolean;
  durationFrames: number;
}

function resolveClip(src: string): string {
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return staticFile(src.replace(/^\/+/, ''));
}

const ShowcaseCutFrame: React.FC<ShowcaseCutProps> = ({
  cutNumber,
  caption,
  badgeText,
  clipSrc,
  isEditorialDesk = false,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  const enter = spring({
    frame,
    fps,
    config: { damping: 24, stiffness: 145 },
  });

  const exitOpacity = interpolate(
    frame,
    [durationFrames - 0.25 * fps, durationFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) }
  );

  // Movimento lento de push-in cinematográfico + deslocamento suave da luz matinal na mesa
  const pushScale = interpolate(frame, [0, durationFrames], [1.0, 1.075], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const lightShiftX = interpolate(frame, [0, durationFrames], [-18, 22], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: '84px 86px 96px',
        opacity: enter * exitOpacity,
        transform: `translateY(${interpolate(enter, [0, 1], [34, 0])}px)`,
      }}
    >
      {/* Legenda editorial discreta no topo */}
      <div
        style={{
          width: '100%',
          maxWidth: 780,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 700,
              color: '#38BDF8',
              letterSpacing: '0.12em',
            }}
          >
            {cutNumber}
          </span>
          <span
            style={{
              fontSize: 23,
              fontWeight: 700,
              color: ARGUS_TOKENS.dark.textPrimary,
              letterSpacing: '-0.01em',
            }}
          >
            {caption}
          </span>
        </div>

        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 15,
            color: ARGUS_TOKENS.dark.brandAccent,
            padding: '6px 14px',
            borderRadius: 9999,
            border: '1px solid rgba(52, 211, 153, 0.32)',
            backgroundColor: 'rgba(4, 120, 87, 0.16)',
            letterSpacing: '0.06em',
          }}
        >
          {badgeText}
        </span>
      </div>

      {/* Moldura limpa Obsidian 9:16 */}
      <div
        style={{
          position: 'relative',
          width: 780,
          height: 1500,
          borderRadius: 52,
          backgroundColor: '#050811',
          border: '2px solid rgba(148, 163, 184, 0.24)',
          boxShadow: '0 40px 100px rgba(0, 0, 0, 0.72), inset 0 0 0 8px #0C1220',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {isEditorialDesk ? (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <Img
              src={staticFile('assets/argus_editorial_desk_9x16.jpg')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${pushScale}) translateX(${lightShiftX * 0.35}px)`,
              }}
            />
            {/* Luz solar matinal lateral em movimento sutil */}
            <div
              style={{
                position: 'absolute',
                inset: -60,
                background:
                  'radial-gradient(ellipse at 25% 30%, rgba(254, 243, 199, 0.16) 0%, transparent 62%)',
                transform: `translateX(${lightShiftX}px)`,
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(to top, rgba(9,13,22,0.72) 0%, transparent 24%, rgba(9,13,22,0.18) 100%)',
                pointerEvents: 'none',
              }}
            />
          </div>
        ) : clipSrc ? (
          <OffthreadVideo
            src={resolveClip(clipSrc)}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export const Scene5MockupPlaceholders: React.FC<Scene5MockupPlaceholdersProps> = ({
  clips,
}) => {
  const { fps } = useVideoConfig();
  // Cena 5 = 10.8s (27.6s -> 38.4s): 4 cortes editoriais de 2.7s (81 frames @ 30fps)
  const cutFrames = Math.round(2.7 * fps);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ARGUS_TOKENS.dark.surfaceBg,
        color: ARGUS_TOKENS.dark.textPrimary,
        fontFamily: FONT_SANS,
      }}
    >
      <Sequence from={0} durationInFrames={cutFrames} name="Cut1_QuestaoRevisada">
        <ShowcaseCutFrame
          cutNumber="01/04"
          caption="cada questão revisada"
          badgeText="GABARITO AUDITADO"
          clipSrc={clips?.slot1 || 'clips/slot-1.mp4'}
          durationFrames={cutFrames}
        />
      </Sequence>

      <Sequence from={cutFrames} durationInFrames={cutFrames} name="Cut2_BancaDecifrada">
        <ShowcaseCutFrame
          cutNumber="02/04"
          caption="cada banca decifrada"
          badgeText="ENGENHARIA REVERSA"
          clipSrc={clips?.slot2 || 'clips/slot-2.mp4'}
          durationFrames={cutFrames}
        />
      </Sequence>

      <Sequence from={cutFrames * 2} durationInFrames={cutFrames} name="Cut3_EditalOrganizado">
        <ShowcaseCutFrame
          cutNumber="03/04"
          caption="o edital decide o foco"
          badgeText="ROTA 80/20"
          clipSrc={clips?.slot3 || 'clips/slot-3.mp4'}
          durationFrames={cutFrames}
        />
      </Sequence>

      <Sequence from={cutFrames * 3} durationInFrames={cutFrames} name="Cut4_MarcaViraMateria">
        <ShowcaseCutFrame
          cutNumber="04/04"
          caption="a marca vira rotina"
          badgeText="CLAREZA DIÁRIA"
          isEditorialDesk
          durationFrames={cutFrames}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
