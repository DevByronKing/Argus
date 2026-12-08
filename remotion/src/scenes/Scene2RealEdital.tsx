import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ARGUS_TOKENS, INITIAL_EXAMS } from '../brand/loadBrandSource';
import { FONT_MONO } from '../brand/fontFamily';
import { ArgusAppChrome } from '../components/ArgusAppChrome';

export const Scene2RealEdital: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const exam = INITIAL_EXAMS[0]; // INSS 2026 - Técnico do Seguro Social (real de mockData.ts)
  const mainSubject = exam.subjects[0];
  const secondarySubjects = exam.subjects.slice(1, 4);

  const enter = spring({
    frame,
    fps,
    config: { damping: 24, stiffness: 135 },
  });

  const barFill = interpolate(frame, [0.35 * fps, 1.45 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const exitOpacity = interpolate(frame, [5.4 * fps, 5.8 * fps], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  const statusColors: Record<string, { bg: string; border: string; fg: string }> = {
    Dominado: {
      bg: 'rgba(16, 185, 129, 0.16)',
      border: 'rgba(52, 211, 153, 0.4)',
      fg: '#34D399',
    },
    'Ponto Cego': {
      bg: 'rgba(244, 63, 94, 0.18)',
      border: 'rgba(251, 113, 133, 0.45)',
      fg: '#FDA4AF',
    },
    Instável: {
      bg: 'rgba(245, 158, 11, 0.16)',
      border: 'rgba(251, 191, 36, 0.4)',
      fg: '#FCD34D',
    },
  };

  return (
    <AbsoluteFill
      style={{
        opacity: enter * exitOpacity,
        transform: `translateY(${(1 - enter) * 32}px)`,
      }}
    >
      <ArgusAppChrome
        activePillar="Planejar"
        moduleLabel="MEU EDITAL ORGANIZADO • O QUE MAIS CAI NA PROVA"
        examPillText={`${exam.banca} • ${exam.daysRemaining} dias`}
      >
        {/* Card Real do Edital Selecionado */}
        <div
          style={{
            padding: '28px 32px',
            borderRadius: 28,
            backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
            border: '1.5px solid rgba(99, 102, 241, 0.45)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
            marginBottom: 24,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 9999,
                  backgroundColor: 'rgba(67, 56, 202, 0.28)',
                  border: '1px solid rgba(129, 140, 248, 0.45)',
                  color: '#A5B4FC',
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                EDITAL PRINCIPAL ATIVO
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 14,
                  color: ARGUS_TOKENS.dark.textMuted,
                }}
              >
                {exam.pdfFileName}
              </span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              {exam.title}
            </div>
            <div style={{ fontSize: 18, color: ARGUS_TOKENS.dark.textSecondary, marginTop: 6 }}>
              Banca <strong>{exam.banca}</strong> • Remuneração {exam.salary} • {exam.vacancies} vagas
            </div>
          </div>

          <div
            style={{
              padding: '14px 22px',
              borderRadius: 18,
              background: 'linear-gradient(135deg, #2563EB, #4338CA)',
              color: '#FFFFFF',
              fontSize: 16,
              fontWeight: 800,
              whiteSpace: 'nowrap',
            }}
          >
            + Enviar Edital PDF
          </div>
        </div>

        {/* Disciplina Principal Expandida com Pesos Reais */}
        <div
          style={{
            padding: '28px 32px',
            borderRadius: 28,
            backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
            border: `1px solid ${ARGUS_TOKENS.dark.borderStrong}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, color: '#FFFFFF' }}>
                {mainSubject.name}
              </div>
              <div style={{ fontSize: 16, color: ARGUS_TOKENS.dark.textMuted, marginTop: 4 }}>
                Peso {mainSubject.weight} • Maior incidência histórica na banca {exam.banca}
              </div>
            </div>
            <div
              style={{
                padding: '8px 18px',
                borderRadius: 9999,
                backgroundColor: 'rgba(56, 189, 248, 0.16)',
                border: '1px solid rgba(56, 189, 248, 0.4)',
                color: '#38BDF8',
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: 800,
              }}
            >
              {mainSubject.relevancePercentage}% DA PROVA
            </div>
          </div>

          {/* Barra de Relevância 80/20 */}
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
                width: `${mainSubject.relevancePercentage * barFill}%`,
                height: '100%',
                borderRadius: 9999,
                background: 'linear-gradient(90deg, #4338CA, #38BDF8, #34D399)',
              }}
            />
          </div>

          {/* Tópicos Reais com Artigos de Lei e Diagnóstico */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 4 }}>
            {mainSubject.topics.slice(0, 4).map((topic, idx) => {
              const itemIn = spring({
                frame: frame - Math.round((0.45 + idx * 0.16) * fps),
                fps,
                config: { damping: 22, stiffness: 150 },
              });
              const badge = statusColors[topic.status] || statusColors.Instável;

              return (
                <div
                  key={topic.id}
                  style={{
                    padding: '18px 22px',
                    borderRadius: 20,
                    backgroundColor: 'rgba(30, 41, 59, 0.55)',
                    border: `1px solid ${ARGUS_TOKENS.dark.borderSubtle}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    opacity: itemIn,
                    transform: `translateX(${(1 - itemIn) * 28}px)`,
                  }}
                >
                  <div style={{ maxWidth: '70%' }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#F8FAFC' }}>
                      {topic.name}
                    </div>
                    <div
                      style={{
                        fontSize: 15,
                        color: '#38BDF8',
                        fontWeight: 600,
                        marginTop: 4,
                      }}
                    >
                      {(topic.articlesOrLaws || []).join(' • ')} • Incidência {topic.frequencyInBanca}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 17,
                        fontWeight: 800,
                        color: badge.fg,
                      }}
                    >
                      {topic.accuracyRate}%
                    </span>
                    <span
                      style={{
                        padding: '7px 14px',
                        borderRadius: 9999,
                        backgroundColor: badge.bg,
                        border: `1px solid ${badge.border}`,
                        color: badge.fg,
                        fontSize: 14,
                        fontWeight: 800,
                        textTransform: 'uppercase',
                      }}
                    >
                      {topic.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Demais Disciplinas Reais do Edital */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {secondarySubjects.map((sub) => (
            <div
              key={sub.id}
              style={{
                padding: '20px 26px',
                borderRadius: 22,
                backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
                border: `1px solid ${ARGUS_TOKENS.dark.borderSubtle}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 18,
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 21, fontWeight: 800, color: '#FFFFFF' }}>{sub.name}</div>
                <div style={{ fontSize: 15, color: ARGUS_TOKENS.dark.textMuted, marginTop: 4 }}>
                  Peso {sub.weight} • {sub.totalTopics} tópicos verticalizados com artigos de lei
                </div>
              </div>
              <div style={{ width: 160, height: 10, borderRadius: 9999, backgroundColor: ARGUS_TOKENS.dark.surfaceElevated, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.min(100, sub.relevancePercentage * 3.5 * barFill)}%`,
                    height: '100%',
                    borderRadius: 9999,
                    background: 'linear-gradient(90deg, #4338CA, #818CF8)',
                  }}
                />
              </div>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  fontWeight: 800,
                  color: '#818CF8',
                  minWidth: 74,
                  textAlign: 'right',
                }}
              >
                {sub.relevancePercentage}%
              </span>
            </div>
          ))}
        </div>

        {/* Barra de Ação Real do EditalParser */}
        <div
          style={{
            marginTop: 18,
            padding: '22px 28px',
            borderRadius: 24,
            background:
              'linear-gradient(135deg, rgba(4,120,87,0.28) 0%, rgba(15,23,42,0.92) 70%)',
            border: '1.5px solid rgba(52, 211, 153, 0.45)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#FFFFFF' }}>
              Rota 80/20 Pronta • PDF Verticalizado Automaticamente
            </div>
            <div style={{ fontSize: 16, color: '#CBD5E1', marginTop: 3 }}>
              Ciclo de estudos adaptativo calibrado pelo peso real da banca {exam.banca}
            </div>
          </div>
          <span
            style={{
              padding: '12px 22px',
              borderRadius: 16,
              backgroundColor: '#047857',
              color: '#FFFFFF',
              fontSize: 17,
              fontWeight: 800,
              whiteSpace: 'nowrap',
            }}
          >
            Gerar Ciclo 80/20 →
          </span>
        </div>
      </ArgusAppChrome>
    </AbsoluteFill>
  );
};
