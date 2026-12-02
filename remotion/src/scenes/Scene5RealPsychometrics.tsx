import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  ARGUS_TOKENS,
  BANCA_PSYCHOMETRIC_PROFILES,
  GUARDIAN_ANIMALS,
  PSYCHOMETRIC_DISTRACTORS,
} from '../brand/loadBrandSource';
import { FONT_MONO } from '../brand/fontFamily';
import { ArgusAppChrome } from '../components/ArgusAppChrome';

export const Scene5RealPsychometrics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 24, stiffness: 140 },
  });

  // Alterna ao vivo de Cebraspe para FGV aos 1.6s mostrando os dados reais de psychometricsData.ts
  const selectedBancaName = frame >= Math.round(1.6 * fps) ? 'FGV' : 'Cebraspe';
  const activeProfile =
    BANCA_PSYCHOMETRIC_PROFILES.find((b) => b.banca === selectedBancaName) ||
    BANCA_PSYCHOMETRIC_PROFILES[0];

  const distractors = PSYCHOMETRIC_DISTRACTORS.slice(0, 3);
  const guardian = GUARDIAN_ANIMALS[0]; // Coruja Atena (real de guardianAnimals.ts)

  const exitOpacity = interpolate(frame, [4.0 * fps, 4.4 * fps], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        opacity: enter * exitOpacity,
        transform: `translateY(${(1 - enter) * 26}px)`,
      }}
    >
      <ArgusAppChrome
        activePillar="Evolução"
        moduleLabel="PSICOMETRIA TRI & ENGENHARIA REVERSA DE BANCAS"
        examPillText={`Banca Ativa: ${activeProfile.banca}`}
      >
        {/* Seletor Real das 4 Bancas Examinadoras */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 22 }}>
          {BANCA_PSYCHOMETRIC_PROFILES.map((bp) => {
            const isSelected = bp.banca === selectedBancaName;
            return (
              <div
                key={bp.banca}
                style={{
                  padding: '18px 20px',
                  borderRadius: 22,
                  backgroundColor: isSelected
                    ? 'rgba(67, 56, 202, 0.34)'
                    : ARGUS_TOKENS.dark.surfaceCard,
                  border: `2px solid ${isSelected ? '#818CF8' : ARGUS_TOKENS.dark.borderSubtle}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF' }}>{bp.banca}</span>
                  {isSelected && (
                    <span style={{ fontSize: 15, fontWeight: 900, color: '#38BDF8' }}>✓</span>
                  )}
                </div>
                <span style={{ fontSize: 13, color: '#A5B4FC', fontWeight: 700 }}>
                  Discriminação {bp.discriminationEfficiency}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Lista Real dos Distratores Mapeados no Sistema */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 22 }}>
          {distractors.map((d, idx) => {
            const cardIn = spring({
              frame: frame - Math.round((0.2 + idx * 0.14) * fps),
              fps,
              config: { damping: 22, stiffness: 150 },
            });
            return (
              <div
                key={d.id}
                style={{
                  padding: '22px 26px',
                  borderRadius: 24,
                  backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
                  border: `1px solid ${ARGUS_TOKENS.dark.borderStrong}`,
                  opacity: cardIn,
                  transform: `translateX(${(1 - cardIn) * 24}px)`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#FFFFFF' }}>
                    {d.name}
                  </span>
                  <span
                    style={{
                      padding: '5px 12px',
                      borderRadius: 9999,
                      backgroundColor: 'rgba(56, 189, 248, 0.15)',
                      border: '1px solid rgba(56, 189, 248, 0.35)',
                      fontFamily: FONT_MONO,
                      fontSize: 13,
                      fontWeight: 800,
                      color: '#38BDF8',
                    }}
                  >
                    {d.bancaSpecialty}
                  </span>
                </div>
                <div style={{ fontSize: 17, color: ARGUS_TOKENS.dark.textSecondary, lineHeight: 1.4 }}>
                  <strong style={{ color: '#34D399' }}>Antídoto Argus: </strong>
                  {d.antidoteStrategy}
                </div>
              </div>
            );
          })}
        </div>

        {/* Palco Real do Guardião Cognitivo Obsidian (fiel a GuardianCinematicStage.tsx) */}
        <div
          style={{
            marginTop: 'auto',
            padding: '22px 28px',
            borderRadius: 28,
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            border: '1.5px solid rgba(96, 165, 250, 0.45)',
            display: 'flex',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <div
            style={{
              width: 112,
              height: 112,
              borderRadius: 9999,
              overflow: 'hidden',
              border: '2.5px solid #60A5FA',
              boxShadow: '0 0 28px rgba(96, 165, 250, 0.45)',
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile('images/avatars/coruja.webp')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#60A5FA', letterSpacing: '0.08em' }}>
              PERFIL COGNITIVO PERSONALIZADO • ANAMNESE ARGUS
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#FFFFFF', marginTop: 4 }}>
              {guardian.name} — {guardian.superpower}
            </div>
            <div style={{ fontSize: 16, color: '#CBD5E1', marginTop: 4 }}>
              Foco {guardian.stats.foco}% • Estratégia {guardian.stats.estrategia}% • Resiliência {guardian.stats.resiliencia}%
            </div>
          </div>
        </div>
      </ArgusAppChrome>
    </AbsoluteFill>
  );
};
