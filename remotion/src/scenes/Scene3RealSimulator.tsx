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
  tokenizeStatement,
} from '../brand/loadBrandSource';
import { FONT_MONO } from '../brand/fontFamily';
import { ArgusAppChrome } from '../components/ArgusAppChrome';

export const Scene3RealSimulator: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Questão 100% real de src/lib/questions/cebraspeQuestions.ts (PF 2024 • Cebraspe)
  const q = CEBRASPE_QUESTIONS[0];
  const tokens = tokenizeStatement(q.statement);

  // Linha do tempo real da interação no Simulador:
  // 0.6s -> Ativa "Grifar" e marca "absoluta (juris et de jure)"
  // 1.5s -> Risca "CERTO" com a tesoura e seleciona "ERRADO" + Certeza ALTA
  // 2.6s -> Confirma resposta -> abre diagnóstico real da pegadinha + lei seca
  const isGrifarActive = frame >= Math.round(0.55 * fps);
  const isEliminatedCerto = frame >= Math.round(1.45 * fps);
  const isSelectedErrado = frame >= Math.round(1.85 * fps);
  const isAnswered = frame >= Math.round(2.65 * fps);

  const diagSpring = spring({
    frame: frame - Math.round(2.65 * fps),
    fps,
    config: { damping: 22, stiffness: 150 },
  });

  const exitOpacity = interpolate(frame, [6.8 * fps, 7.2 * fps], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  const highlightedWords = new Set(['absoluta', '(juris', 'et', 'de', 'jure),']);

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      <ArgusAppChrome
        activePillar="Praticar"
        moduleLabel="SIMULADOR DE QUESTÕES • MODO FOCO [F]"
        examPillText={`${q.institution} ${q.year} • Banca ${q.banca}`}
      >
        {/* Card Principal da Questão (fiel a QuizSimulator.tsx) */}
        <div
          style={{
            padding: '30px 34px',
            borderRadius: 28,
            backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
            border: `1px solid ${ARGUS_TOKENS.dark.borderStrong}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}
        >
          {/* Barra Superior: Banca + Botões Reais Grifar / Riscar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span
                style={{
                  padding: '6px 14px',
                  borderRadius: 10,
                  backgroundColor: 'rgba(99, 102, 241, 0.22)',
                  border: '1px solid rgba(129, 140, 248, 0.4)',
                  color: '#A5B4FC',
                  fontSize: 15,
                  fontWeight: 800,
                }}
              >
                {q.banca.toUpperCase()} • {q.year}
              </span>
              <span style={{ fontSize: 17, fontWeight: 700, color: ARGUS_TOKENS.dark.textSecondary }}>
                {q.subjectName} — {q.topicName}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <span
                style={{
                  padding: '8px 16px',
                  borderRadius: 12,
                  fontSize: 15,
                  fontWeight: 800,
                  backgroundColor: isGrifarActive
                    ? 'rgba(251, 191, 36, 0.24)'
                    : 'rgba(255,255,255,0.06)',
                  border: `1.5px solid ${isGrifarActive ? '#FBBF24' : 'rgba(255,255,255,0.14)'}`,
                  color: isGrifarActive ? '#FDE68A' : '#CBD5E1',
                }}
              >
                {isGrifarActive ? '✎ Grifando ✓' : '✎ Grifar'}
              </span>
              <span
                style={{
                  padding: '8px 16px',
                  borderRadius: 12,
                  fontSize: 15,
                  fontWeight: 800,
                  backgroundColor: isEliminatedCerto
                    ? 'rgba(244, 63, 94, 0.22)'
                    : 'rgba(255,255,255,0.06)',
                  border: `1.5px solid ${isEliminatedCerto ? '#FB7185' : 'rgba(255,255,255,0.14)'}`,
                  color: isEliminatedCerto ? '#FECDD3' : '#CBD5E1',
                }}
              >
                ✂ Riscar
              </span>
            </div>
          </div>

          {/* Enunciado Real com Grifo Tokenizado Real */}
          <div
            style={{
              fontSize: 26,
              lineHeight: 1.52,
              color: '#F8FAFC',
              fontWeight: 500,
            }}
          >
            {tokens.map((t) => {
              if (t.isWhitespace) return <React.Fragment key={t.index}>{t.text}</React.Fragment>;
              const shouldMark = isGrifarActive && highlightedWords.has(t.text);
              if (shouldMark) {
                return (
                  <mark
                    key={t.index}
                    style={{
                      backgroundColor: 'rgba(250, 204, 21, 0.34)',
                      color: '#FEF08A',
                      padding: '2px 5px',
                      borderRadius: 6,
                      borderBottom: '3px solid #FBBF24',
                      fontWeight: 700,
                    }}
                  >
                    {t.text}
                  </mark>
                );
              }
              return <span key={t.index}>{t.text}</span>;
            })}
          </div>

          {/* Seletor Real de Nível de Certeza */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 20px',
              borderRadius: 18,
              backgroundColor: 'rgba(15, 23, 42, 0.8)',
              border: `1px solid ${ARGUS_TOKENS.dark.borderSubtle}`,
            }}
          >
            <span style={{ fontSize: 17, fontWeight: 700, color: ARGUS_TOKENS.dark.textSecondary }}>
              Nível de Certeza antes do gabarito:
            </span>
            <div style={{ display: 'flex', gap: 10 }}>
              {[
                { label: 'CERTEZA ALTA', active: true, color: '#38BDF8' },
                { label: 'DÚVIDA', active: false, color: '#FBBF24' },
                { label: 'CHUTE', active: false, color: '#FB7185' },
              ].map((c) => (
                <span
                  key={c.label}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 12,
                    fontSize: 14,
                    fontWeight: 800,
                    backgroundColor:
                      c.active && isSelectedErrado
                        ? 'rgba(56, 189, 248, 0.22)'
                        : 'rgba(255,255,255,0.05)',
                    border: `1.5px solid ${
                      c.active && isSelectedErrado ? c.color : 'rgba(255,255,255,0.1)'
                    }`,
                    color: c.active && isSelectedErrado ? '#E0F2FE' : ARGUS_TOKENS.dark.textMuted,
                  }}
                >
                  {c.label}
                </span>
              ))}
            </div>
          </div>

          {/* Alternativas Reais com Eliminação por Tesoura */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div
              style={{
                padding: '20px 24px',
                borderRadius: 20,
                backgroundColor: 'rgba(255,255,255,0.03)',
                border: '1.5px solid rgba(255,255,255,0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                opacity: isEliminatedCerto ? 0.45 : 1,
              }}
            >
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  textDecoration: isEliminatedCerto ? 'line-through' : 'none',
                  textDecorationColor: '#F43F5E',
                  textDecorationThickness: 3,
                  color: isEliminatedCerto ? '#FDA4AF' : '#E2E8F0',
                }}
              >
                CERTO
              </span>
              <span style={{ fontSize: 18, color: '#FB7185', fontWeight: 800 }}>✂</span>
            </div>

            <div
              style={{
                padding: '20px 24px',
                borderRadius: 20,
                backgroundColor: isAnswered
                  ? 'rgba(16, 185, 129, 0.22)'
                  : isSelectedErrado
                    ? 'rgba(67, 56, 202, 0.32)'
                    : 'rgba(255,255,255,0.05)',
                border: `2px solid ${
                  isAnswered
                    ? '#34D399'
                    : isSelectedErrado
                      ? '#818CF8'
                      : 'rgba(255,255,255,0.12)'
                }`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF' }}>ERRADO</span>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: isAnswered ? '#34D399' : '#A5B4FC',
                }}
              >
                {isAnswered ? '✓ GABARITO' : isSelectedErrado ? '● Marcado' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Painel Real de Desmonte da Pegadinha + Lei Seca (fiel a QuizExplanationPanel.tsx) */}
        {isAnswered && (
          <div
            style={{
              marginTop: 22,
              padding: '28px 32px',
              borderRadius: 28,
              backgroundColor: 'rgba(6, 78, 59, 0.28)',
              border: '1.5px solid rgba(52, 211, 153, 0.45)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              opacity: diagSpring,
              transform: `translateY(${(1 - diagSpring) * 28}px)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 22, fontWeight: 900, color: '#34D399' }}>
                ✓ Pegadinha da Banca Desmontada • Generalização Indevida
              </span>
              <span
                style={{
                  padding: '6px 14px',
                  borderRadius: 9999,
                  backgroundColor: 'rgba(56, 189, 248, 0.18)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  fontWeight: 700,
                  color: '#38BDF8',
                }}
              >
                {(q.lawArticles || [])[0]}
              </span>
            </div>

            <div
              style={{
                padding: '16px 20px',
                borderRadius: 18,
                backgroundColor: 'rgba(244, 63, 94, 0.14)',
                border: '1px solid rgba(251, 113, 133, 0.35)',
                fontSize: 19,
                color: '#FFE4E6',
                lineHeight: 1.4,
              }}
            >
              <strong style={{ color: '#FDA4AF' }}>Armadilha Cebraspe: </strong>
              {q.options[0].distractorReason}
            </div>

            <div style={{ fontSize: 19, color: '#E2E8F0', lineHeight: 1.45 }}>
              <strong style={{ color: '#6EE7B7' }}>Fundamento Legal: </strong>
              {q.explanation}
            </div>
          </div>
        )}
      </ArgusAppChrome>
    </AbsoluteFill>
  );
};
