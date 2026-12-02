import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  ARGUS_TOKENS,
  CEBRASPE_QUESTIONS,
  FGV_QUESTIONS,
} from '../brand/loadBrandSource';
import { FONT_MONO } from '../brand/fontFamily';
import { ArgusAppChrome } from '../components/ArgusAppChrome';

export const Scene4RealRevancheSRS: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  const q1 = CEBRASPE_QUESTIONS[0];
  const q2 = FGV_QUESTIONS[0];

  const enter = spring({
    frame,
    fps,
    config: { damping: 24, stiffness: 140 },
  });

  // Giro 3D real do Flashcard SM-2 aos 2.1s
  const flipProgress = interpolate(frame, [2.0 * fps, 2.75 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const isFlipped = flipProgress >= 0.5;
  const rotateYDeg = interpolate(
    flipProgress,
    [0, 0.5, 1],
    [0, 90, 0]
  );

  const ratedActive = frame >= Math.round(3.8 * fps);

  const exitOpacity = interpolate(frame, [5.2 * fps, 5.6 * fps], [1, 0], {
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
        activePillar="Praticar"
        moduleLabel="MODO REVANCHE & FLASHCARDS SM-2 • AUTOMAÇÃO 0-CLIQUE"
        examPillText="Erros & Chutes Capturados Automaticamente"
      >
        {/* Banner Real da Costura Automática Zero-Clique */}
        <div
          style={{
            padding: '22px 28px',
            borderRadius: 24,
            background:
              'linear-gradient(135deg, rgba(67,56,202,0.28) 0%, rgba(16,185,129,0.18) 100%)',
            border: '1.5px solid rgba(129, 140, 248, 0.45)',
            marginBottom: 22,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF' }}>
              ⚡ Pipeline Cognitivo Automático (Zero Cliques)
            </div>
            <div style={{ fontSize: 17, color: '#CBD5E1', marginTop: 4 }}>
              Errou com Certeza Alta → <strong>Modo Revanche (24h)</strong> • Acertou no Chute → <strong>Flashcard SM-2 (48h)</strong>
            </div>
          </div>
          <span
            style={{
              padding: '8px 16px',
              borderRadius: 9999,
              backgroundColor: 'rgba(52, 211, 153, 0.2)',
              border: '1px solid #34D399',
              color: '#6EE7B7',
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 800,
            }}
          >
            ATIVO
          </span>
        </div>

        {/* Fila Real do Caderno de Erros / Modo Revanche */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {[
            {
              tag: 'ERRO • CERTEZA ALTA',
              tagColor: '#FDA4AF',
              tagBg: 'rgba(244,63,94,0.18)',
              banca: `${q1.banca} • ${q1.institution}`,
              topic: q1.topicName,
              due: 'Revanche: Hoje',
            },
            {
              tag: 'ACERTO NO CHUTE',
              tagColor: '#FCD34D',
              tagBg: 'rgba(245,158,11,0.18)',
              banca: `${q2.banca} • ${q2.institution}`,
              topic: q2.topicName,
              due: 'Revisão: 48h',
            },
          ].map((item, idx) => (
            <div
              key={idx}
              style={{
                padding: '22px 24px',
                borderRadius: 24,
                backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
                border: `1px solid ${ARGUS_TOKENS.dark.borderStrong}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    padding: '5px 12px',
                    borderRadius: 9999,
                    backgroundColor: item.tagBg,
                    color: item.tagColor,
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  {item.tag}
                </span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 14, color: '#38BDF8', fontWeight: 700 }}>
                  {item.due}
                </span>
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.3 }}>
                {item.topic}
              </div>
              <div style={{ fontSize: 15, color: ARGUS_TOKENS.dark.textMuted }}>
                {item.banca}
              </div>
            </div>
          ))}
        </div>

        {/* Player Real SRS Flashcard 3D (fiel a SRSFlashcardPlayer.tsx) */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '34px 38px',
            borderRadius: 32,
            backgroundColor: isFlipped ? 'rgba(6, 78, 59, 0.28)' : ARGUS_TOKENS.dark.surfaceCard,
            border: `2px solid ${isFlipped ? '#34D399' : '#6366F1'}`,
            boxShadow: '0 25px 70px rgba(0,0,0,0.55)',
            transform: `perspective(1200px) rotateY(${rotateYDeg}deg)`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                padding: '7px 16px',
                borderRadius: 9999,
                backgroundColor: isFlipped
                  ? 'rgba(52,211,153,0.2)'
                  : 'rgba(99,102,241,0.22)',
                color: isFlipped ? '#6EE7B7' : '#A5B4FC',
                fontFamily: FONT_MONO,
                fontSize: 15,
                fontWeight: 800,
              }}
            >
              {isFlipped ? 'VERSO • ANTÍDOTO DA LEI SECA' : 'FRENTE • FLASHCARD GERADO DO SEU ERRO'}
            </span>
            <span style={{ fontSize: 16, color: ARGUS_TOKENS.dark.textMuted, fontWeight: 700 }}>
              Algoritmo SM-2 • Repetição Espaçada
            </span>
          </div>

          <div style={{ textAlign: 'center', padding: '16px 24px' }}>
            {!isFlipped ? (
              <>
                <div style={{ fontSize: 32, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.38 }}>
                  A presunção de legitimidade dos atos administrativos no Direito Brasileiro é absoluta ou relativa?
                </div>
                <div style={{ marginTop: 22, fontSize: 18, color: '#38BDF8', fontWeight: 700 }}>
                  ↻ Virando cartão para revelar fundamentação...
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 31, fontWeight: 800, color: '#ECFDF5', lineHeight: 1.4 }}>
                  {q1.explanation}
                </div>
                <div
                  style={{
                    marginTop: 18,
                    display: 'inline-block',
                    padding: '8px 18px',
                    borderRadius: 9999,
                    backgroundColor: 'rgba(56,189,248,0.18)',
                    border: '1px solid rgba(56,189,248,0.4)',
                    fontFamily: FONT_MONO,
                    fontSize: 17,
                    color: '#38BDF8',
                    fontWeight: 700,
                  }}
                >
                  Base Legal: {(q1.lawArticles || [])[0]}
                </div>
              </>
            )}
          </div>

          {/* Botões Reais de Avaliação SM-2 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
            {[
              { label: 'Errei', interval: '1 dia', color: '#F43F5E', highlight: false },
              { label: 'Difícil', interval: '3 dias', color: '#F59E0B', highlight: false },
              { label: 'Bom', interval: '7 dias', color: '#10B981', highlight: true },
              { label: 'Fácil', interval: '14 dias', color: '#38BDF8', highlight: false },
            ].map((btn) => {
              const active = isFlipped && ratedActive && btn.highlight;
              return (
                <div
                  key={btn.label}
                  style={{
                    padding: '16px 12px',
                    borderRadius: 18,
                    textAlign: 'center',
                    backgroundColor: active ? 'rgba(16,185,129,0.28)' : 'rgba(15,23,42,0.82)',
                    border: `2px solid ${active ? btn.color : 'rgba(255,255,255,0.1)'}`,
                    opacity: isFlipped ? 1 : 0.4,
                    transform: active ? 'scale(1.04)' : 'scale(1)',
                  }}
                >
                  <div style={{ fontSize: 20, fontWeight: 800, color: '#FFFFFF' }}>{btn.label}</div>
                  <div style={{ fontSize: 14, color: btn.color, fontWeight: 700, marginTop: 2 }}>
                    {btn.interval}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ArgusAppChrome>
    </AbsoluteFill>
  );
};
