import { ImageResponse } from 'next/og';

export const alt = 'Argus — Preparação Inteligente para Concursos Públicos e OAB';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          backgroundColor: '#090D16',
          color: '#F8FAFC',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                backgroundColor: '#4338CA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '26px',
                fontWeight: 800,
                color: '#FFFFFF',
              }}
            >
              A
            </div>
            <span style={{ fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>
              Argus
            </span>
          </div>
          <div
            style={{
              padding: '10px 20px',
              borderRadius: '999px',
              backgroundColor: 'rgba(52, 211, 153, 0.14)',
              border: '1px solid rgba(52, 211, 153, 0.4)',
              color: '#34D399',
              fontSize: '18px',
              fontWeight: 700,
            }}
          >
            Concursos Públicos &amp; OAB • 8 Bancas
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '980px' }}>
          <div
            style={{
              fontSize: '60px',
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
            }}
          >
            Pare de errar na prova matérias que você já estudou.
          </div>
          <div style={{ fontSize: '26px', lineHeight: 1.4, color: '#CBD5E1' }}>
            Edital organizado por importância, 2.400+ questões comentadas de alta cobrança, caderno de erros e revisão automática.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #1E293B',
            paddingTop: '24px',
            fontSize: '20px',
            color: '#94A3B8',
          }}
        >
          <span>FGV • Cebraspe • FCC • Vunesp • Cesgranrio • IBFC • AOCP • Quadrix</span>
          <span style={{ color: '#818CF8', fontWeight: 700 }}>Teste 7 questões grátis</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
