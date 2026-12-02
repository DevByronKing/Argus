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
import { MinimalBrandIcon } from '../components/MinimalIcons';

export interface MockupClipSlots {
  slot1?: string;
  slot2?: string;
  slot3?: string;
}

interface Scene5MockupPlaceholdersProps {
  clips?: MockupClipSlots;
}

interface SlotCardProps {
  slotNumber: string;
  caption: string;
  subCaption: string;
  durationSecLabel: string;
  clipSrc?: string;
  variant: 'kling-desk' | 'ui-edital-tri' | 'ui-zen-grifar';
  slotDurationFrames: number;
}

const MockupSlotFrame: React.FC<SlotCardProps> = ({
  slotNumber,
  caption,
  subCaption,
  durationSecLabel,
  clipSrc,
  variant,
  slotDurationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  const enter = spring({
    frame,
    fps,
    config: { damping: 22, stiffness: 130 },
  });

  const exitOpacity = interpolate(
    frame,
    [slotDurationFrames - 0.32 * fps, slotDurationFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) }
  );

  const subtlePushScale = interpolate(frame, [0, slotDurationFrames], [1, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: '96px 86px 110px',
        opacity: enter * exitOpacity,
        transform: `translateY(${interpolate(enter, [0, 1], [48, 0])}px)`,
      }}
    >
      {/* Legenda discreta no topo */}
      <div
        style={{
          width: '100%',
          maxWidth: 780,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 28,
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
            {slotNumber}
          </span>
          <span
            style={{
              fontSize: 22,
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
            fontSize: 16,
            color: ARGUS_TOKENS.dark.textMuted,
            padding: '6px 14px',
            borderRadius: 9999,
            border: `1px solid ${ARGUS_TOKENS.dark.borderSubtle}`,
            backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
          }}
        >
          {durationSecLabel}
        </span>
      </div>

      {/* Moldura limpa de dispositivo / frame 9:16 */}
      <div
        style={{
          position: 'relative',
          width: 780,
          height: 1420,
          borderRadius: 56,
          backgroundColor: '#050811',
          border: '2px solid rgba(148, 163, 184, 0.22)',
          boxShadow: '0 40px 100px rgba(0, 0, 0, 0.72), inset 0 0 0 8px #0C1220',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Dynamic Island minimalista */}
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 150,
            height: 28,
            borderRadius: 9999,
            backgroundColor: '#090D16',
            border: '1px solid rgba(255,255,255,0.08)',
            zIndex: 20,
          }}
        />

        {clipSrc ? (
          <OffthreadVideo
            src={clipSrc}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : variant === 'kling-desk' ? (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <Img
              src={staticFile('assets/argus_editorial_desk_9x16.jpg')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${subtlePushScale})`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(to top, rgba(9,13,22,0.88) 0%, transparent 28%, rgba(9,13,22,0.35) 100%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 44,
                left: 40,
                right: 40,
                padding: '18px 24px',
                borderRadius: 20,
                backgroundColor: 'rgba(9, 13, 22, 0.76)',
                border: '1px solid rgba(255,255,255,0.14)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 15,
                    color: '#38BDF8',
                    letterSpacing: '0.1em',
                  }}
                >
                  PLACEHOLDER KLING / NANO BANANA
                </div>
                <div style={{ fontSize: 20, color: '#F8FAFC', fontWeight: 600, marginTop: 4 }}>
                  {subCaption}
                </div>
              </div>
              <MinimalBrandIcon kind="edital" size={34} color="#F8FAFC" accentColor="#34D399" />
            </div>
          </div>
        ) : (
          /* Estrutura limpa de placeholder aguardando captura real UI Mobile */
          <div
            style={{
              flex: 1,
              padding: '96px 48px 54px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              background:
                'radial-gradient(circle at 50% 0%, rgba(67,56,202,0.18) 0%, #090D16 55%)',
            }}
          >
            {/* Header wireframe da tela UI */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 17,
                    color: ARGUS_TOKENS.dark.brandAccent,
                    letterSpacing: '0.1em',
                  }}
                >
                  {variant === 'ui-edital-tri'
                    ? '?tab=edital • ?tab=psychometrics'
                    : '?tab=simulator • MODO ZEN [F]'}
                </span>
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 9999,
                    backgroundColor: '#38BDF8',
                  }}
                />
              </div>

              <div
                style={{
                  padding: 32,
                  borderRadius: 28,
                  backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
                  border: `1px solid ${ARGUS_TOKENS.dark.borderSubtle}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <MinimalBrandIcon
                    kind={variant === 'ui-edital-tri' ? 'alvo' : 'livro'}
                    size={42}
                    color="#F9FAFB"
                    accentColor={
                      variant === 'ui-edital-tri'
                        ? ARGUS_TOKENS.dark.brandPrimary
                        : ARGUS_TOKENS.dark.brandAccent
                    }
                  />
                  <div style={{ fontSize: 28, fontWeight: 800, color: '#F9FAFB' }}>
                    {variant === 'ui-edital-tri'
                      ? 'Edital 80/20 & Radar de Bancas'
                      : 'Grifar, Riscar & Modo Foco Zen'}
                  </div>
                </div>
                <div
                  style={{
                    height: 12,
                    borderRadius: 9999,
                    backgroundColor: ARGUS_TOKENS.dark.surfaceElevated,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.round(62 + (frame / slotDurationFrames) * 28)}%`,
                      height: '100%',
                      backgroundColor:
                        variant === 'ui-edital-tri'
                          ? ARGUS_TOKENS.dark.brandPrimary
                          : ARGUS_TOKENS.dark.brandAccent,
                    }}
                  />
                </div>
              </div>

              {/* Barras esquemáticas limpas */}
              {[0.92, 0.76, 0.84].map((w, rowIdx) => (
                <div
                  key={rowIdx}
                  style={{
                    padding: '26px 28px',
                    borderRadius: 24,
                    backgroundColor: 'rgba(17, 24, 39, 0.72)',
                    border: `1px solid ${ARGUS_TOKENS.dark.borderSubtle}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      height: 16,
                      width: `${Math.round(w * 65)}%`,
                      borderRadius: 8,
                      backgroundColor: ARGUS_TOKENS.dark.surfaceElevated,
                    }}
                  />
                  <div
                    style={{
                      height: 12,
                      width: `${Math.round(w * 92)}%`,
                      borderRadius: 8,
                      backgroundColor: 'rgba(56, 189, 248, 0.16)',
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Rodapé do slot indicando o arquivo de captura */}
            <div
              style={{
                padding: '24px 28px',
                borderRadius: 24,
                border: '1.5px dashed rgba(129, 140, 248, 0.45)',
                backgroundColor: 'rgba(67, 56, 202, 0.12)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 16,
                  color: ARGUS_TOKENS.dark.brandPrimaryHover,
                  letterSpacing: '0.08em',
                }}
              >
                ESPAÇO DE INSERÇÃO UI REAL • {durationSecLabel}
              </span>
              <span style={{ fontSize: 22, fontWeight: 700, color: '#F9FAFB' }}>
                {subCaption}
              </span>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const Scene5MockupPlaceholders: React.FC<Scene5MockupPlaceholdersProps> = ({
  clips,
}) => {
  const { fps } = useVideoConfig();
  // Cena 5 dura 11s (25s -> 36s = 330f @ 30fps): 3 slots iguais (~3.67s / 110f cada)
  const slot1Frames = Math.round(3.667 * fps);
  const slot2Frames = Math.round(3.667 * fps);
  const slot3Frames = Math.round(11 * fps) - slot1Frames - slot2Frames;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ARGUS_TOKENS.dark.surfaceBg,
        color: ARGUS_TOKENS.dark.textPrimary,
        fontFamily: FONT_SANS,
      }}
    >
      <Sequence from={0} durationInFrames={slot1Frames}>
        <MockupSlotFrame
          slotNumber="01/03"
          caption="a marca vira matéria"
          subCaption="remotion/public/clips/slot-1.mp4 (Kling 9:16)"
          durationSecLabel="3.6s"
          clipSrc={clips?.slot1}
          variant="kling-desk"
          slotDurationFrames={slot1Frames}
        />
      </Sequence>

      <Sequence from={slot1Frames} durationInFrames={slot2Frames}>
        <MockupSlotFrame
          slotNumber="02/03"
          caption="edital + psicometria tri"
          subCaption="remotion/public/clips/slot-2.mp4 (UI Edital/TRI)"
          durationSecLabel="3.6s"
          clipSrc={clips?.slot2}
          variant="ui-edital-tri"
          slotDurationFrames={slot2Frames}
        />
      </Sequence>

      <Sequence from={slot1Frames + slot2Frames} durationInFrames={slot3Frames}>
        <MockupSlotFrame
          slotNumber="03/03"
          caption="combate no modo zen"
          subCaption="remotion/public/clips/slot-3.mp4 (UI Modo Zen)"
          durationSecLabel="3.6s"
          clipSrc={clips?.slot3}
          variant="ui-zen-grifar"
          slotDurationFrames={slot3Frames}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
