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

  const distractors = [
    PSYCHOMETRIC_DISTRACTORS[0],
    PSYCHOMETRIC_DISTRACTORS[1],
    PSYCHOMETRIC_DISTRACTORS[2],
    PSYCHOMETRIC_DISTRACTORS[4],
  ];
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
        {/* Banner Real da Banca Ativa (fiel a BancaPsychometrics.tsx) */}
        <div
          style={{
            padding: '24px 28px',
            borderRadius: 26,
            background:
              'linear-gradient(135deg, rgba(67,56,202,0.34) 0%, rgba(15,23,42,0.92) 70%)',
            border: '1.5px solid rgba(129, 140, 248, 0.45)',
            marginBottom: 18,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.08em' }}>
              A MENTE DO EXAMINADOR DECODIFICADA • 8 ARQUÉTIPOS
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: '#FFFFFF', marginTop: 4 }}>
              {activeProfile.banca}: {activeProfile.tagline}
            </div>
          </div>
          <div
            style={{
              padding: '14px 22px',
              borderRadius: 20,
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              textAlign: 'center',
              flexShrink: 0,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 900, color: '#38BDF8' }}>
              {activeProfile.discriminationEfficiency}%
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#94A3B8' }}>
              Discriminação TRI
            </div>
          </div>
        </div>

        {/* Seletor Real das 4 Bancas Examinadoras */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 18 }}>
          {BANCA_PSYCHOMETRIC_PROFILES.map((bp) => {
            const isSelected = bp.banca === selectedBancaName;
            return (
              <div
                key={bp.banca}
                style={{
                  padding: '16px 18px',
                  borderRadius: 20,
                  backgroundColor: isSelected
                    ? 'rgba(67, 56, 202, 0.34)'
                    : ARGUS_TOKENS.dark.surfaceCard,
                  border: `2px solid ${isSelected ? '#818CF8' : ARGUS_TOKENS.dark.borderSubtle}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 21, fontWeight: 900, color: '#FFFFFF' }}>{bp.banca}</span>
                  {isSelected && (
                    <span style={{ fontSize: 15, fontWeight: 900, color: '#38BDF8' }}>✓</span>
                  )}
                </div>
                <span style={{ fontSize: 13, color: '#A5B4FC', fontWeight: 700 }}>
                  TRI {bp.discriminationEfficiency}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Lista Real dos 4 Principais Distratores Mapeados no Sistema */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {distractors.map((d, idx) => {
            const cardIn = spring({
              frame: frame - Math.round((0.18 + idx * 0.12) * fps),
              fps,
              config: { damping: 22, stiffness: 150 },
            });
            return (
              <div
                key={d.id}
                style={{
                  padding: '20px 24px',
                  borderRadius: 22,
                  backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
                  border: `1px solid ${ARGUS_TOKENS.dark.borderStrong}`,
                  opacity: cardIn,
                  transform: `translateX(${(1 - cardIn) * 24}px)`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 21, fontWeight: 800, color: '#FFFFFF' }}>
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
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {d.bancaSpecialty}
                  </span>
                </div>
                <div style={{ fontSize: 17, color: ARGUS_TOKENS.dark.textSecondary, lineHeight: 1.38 }}>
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
            marginTop: 18,
            padding: '22px 26px',
            borderRadius: 26,
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            border: '1.5px solid rgba(96, 165, 250, 0.45)',
            display: 'flex',
            alignItems: 'center',
            gap: 22,
          }}
        >
          <div
            style={{
              width: 108,
              height: 108,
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
            <div style={{ fontSize: 25, fontWeight: 900, color: '#FFFFFF', marginTop: 4 }}>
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
