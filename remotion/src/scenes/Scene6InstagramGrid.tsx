import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  ARGUS_TOKENS,
  BRAND_MANIFESTO,
  BrandLogo,
  MANIFESTO_PALETTE_BANDS,
} from '../brand/loadBrandSource';
import { FONT_MONO, FONT_SANS } from '../brand/fontFamily';
import { MinimalBrandIcon } from '../components/MinimalIcons';

export const Scene6InstagramGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  // Zoom-out revelando o perfil @argus e os 9 cards harmônicos
  const zoomScale = interpolate(frame, [0, 3.4 * fps], [2.25, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const translateY = interpolate(frame, [0, 3.4 * fps], [-300, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const headerOpacity = interpolate(frame, [1.2 * fps, 2.8 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

  const exitOpacity = interpolate(frame, [5.55 * fps, 6.0 * fps], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  const cards = [
    {
      bg: ARGUS_TOKENS.light.brandPrimary,
      fg: '#FFFFFF',
      tag: '01 • EDITAL',
      title: 'rota 80/20',
      icon: 'edital' as const,
    },
    {
      bg: ARGUS_TOKENS.dark.surfaceCard,
      fg: ARGUS_TOKENS.dark.textPrimary,
      tag: '02 • FGV / CEBRASPE',
      title: 'desmonte de banca',
      icon: 'alvo' as const,
    },
    {
      bg: ARGUS_TOKENS.light.surfaceBg,
      fg: ARGUS_TOKENS.light.textPrimary,
      tag: '03 • TIPOGRAFIA',
      title: 'Aa',
      isBigAa: true,
    },
    {
      bg: ARGUS_TOKENS.dark.surfaceElevated,
      fg: ARGUS_TOKENS.dark.textPrimary,
      tag: '04 • ZERO CLIQUE',
      title: 'revanche + sm-2',
      icon: 'cerebro' as const,
    },
    {
      bg: '#080C14',
      fg: '#FFFFFF',
      tag: '05 • ARGUS',
      isCenterLogo: true,
    },
    {
      bg: ARGUS_TOKENS.light.brandAccent,
      fg: '#FFFFFF',
      tag: '06 • APROVAÇÃO',
      title: 'clareza tática',
      icon: 'escudo' as const,
    },
    {
      bg: ARGUS_TOKENS.dark.surfaceCard,
      fg: ARGUS_TOKENS.dark.textPrimary,
      tag: '07 • LEI SECA',
      title: 'vade mecum vivo',
      icon: 'livro' as const,
    },
    {
      bg: ARGUS_TOKENS.dark.brandPrimary,
      fg: ARGUS_TOKENS.dark.textOnBrand,
      tag: '08 • MANIFESTO',
      title: 'estudar sem ruído',
    },
    {
      bg: ARGUS_TOKENS.dark.surfaceElevated,
      fg: ARGUS_TOKENS.dark.textPrimary,
      tag: '09 • VIGÍLIA',
      title: 'olhar cirúrgico',
      icon: 'coruja' as const,
    },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ARGUS_TOKENS.dark.surfaceBg,
        color: ARGUS_TOKENS.dark.textPrimary,
        fontFamily: FONT_SANS,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        opacity: exitOpacity,
      }}
    >
      <div
        style={{
          width: 920,
          borderRadius: 48,
          backgroundColor: '#0B101B',
          border: `1.5px solid ${ARGUS_TOKENS.dark.borderSubtle}`,
          boxShadow: '0 40px 100px rgba(0,0,0,0.65)',
          padding: '44px 40px',
          transform: `translateY(${translateY}px) scale(${zoomScale})`,
          transformOrigin: '50% 62%',
        }}
      >
        {/* Barra superior estilo perfil Instagram limpo */}
        <div
          style={{
            opacity: headerOpacity,
            display: 'flex',
            flexDirection: 'column',
            gap: 26,
            marginBottom: 34,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.02em' }}>
                {BRAND_MANIFESTO.instagramHandle}
              </span>
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 9999,
                  backgroundColor: '#38BDF8',
                  color: '#080C14',
                  fontSize: 15,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ✓
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                gap: 8,
              }}
            >
              {MANIFESTO_PALETTE_BANDS.map((b) => (
                <span
                  key={b.id}
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 9999,
                    backgroundColor: b.hex,
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <div
              style={{
                padding: 6,
                borderRadius: 9999,
                background: 'linear-gradient(135deg, #38BDF8, #4338CA, #34D399)',
              }}
            >
              <div
                style={{
                  width: 122,
                  height: 122,
                  borderRadius: 9999,
                  backgroundColor: '#080C14',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BrandLogo size={84} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 40 }}>
              {[
                { num: '142', label: 'posts' },
                { num: '28,4k', label: 'candidatos' },
                { num: '5 bancas', label: 'mapeadas' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div style={{ fontSize: 30, fontWeight: 800 }}>{stat.num}</div>
                  <div
                    style={{
                      fontSize: 17,
                      color: ARGUS_TOKENS.dark.textMuted,
                    }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>Argus • Acelerador Cognitivo</div>
            <div
              style={{
                fontSize: 20,
                color: ARGUS_TOKENS.dark.textSecondary,
                marginTop: 4,
                lineHeight: 1.35,
              }}
            >
              {BRAND_MANIFESTO.positioningQuote}
            </div>
          </div>

          {/* 3 Destaques harmônicos */}
          <div style={{ display: 'flex', gap: 26 }}>
            {[
              { name: 'O Sistema', icon: 'escudo' as const, ring: '#38BDF8' },
              { name: 'Recursos', icon: 'edital' as const, ring: ARGUS_TOKENS.dark.brandPrimary },
              { name: 'Vantagens', icon: 'alvo' as const, ring: ARGUS_TOKENS.dark.brandAccent },
            ].map((hl) => (
              <div
                key={hl.name}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}
              >
                <div
                  style={{
                    width: 78,
                    height: 78,
                    borderRadius: 9999,
                    border: `2px solid ${hl.ring}`,
                    backgroundColor: ARGUS_TOKENS.dark.surfaceCard,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MinimalBrandIcon kind={hl.icon} size={34} color="#F9FAFB" accentColor={hl.ring} />
                </div>
                <span style={{ fontSize: 15, color: ARGUS_TOKENS.dark.textMuted, fontWeight: 600 }}>
                  {hl.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Grid 3x3 de 9 cards harmônicos */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 12,
          }}
        >
          {cards.map((card, i) => (
            <div
              key={i}
              style={{
                aspectRatio: '1 / 1',
                borderRadius: 18,
                backgroundColor: card.bg,
                color: card.fg,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: card.isCenterLogo ? 'center' : 'space-between',
                alignItems: card.isCenterLogo ? 'center' : 'flex-start',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {card.isCenterLogo ? (
                <BrandLogo size={108} showGlow />
              ) : (
                <>
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 12,
                        letterSpacing: '0.08em',
                        opacity: 0.78,
                      }}
                    >
                      {card.tag}
                    </span>
                    {card.icon && (
                      <MinimalBrandIcon
                        kind={card.icon}
                        size={26}
                        color={card.fg}
                        accentColor={
                          card.fg === '#FFFFFF' ? '#38BDF8' : ARGUS_TOKENS.dark.brandAccent
                        }
                      />
                    )}
                  </div>

                  <div
                    style={{
                      fontSize: card.isBigAa ? 76 : 25,
                      fontWeight: 800,
                      letterSpacing: '-0.02em',
                      lineHeight: 1.08,
                    }}
                  >
                    {card.title}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
