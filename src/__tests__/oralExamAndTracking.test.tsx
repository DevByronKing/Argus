import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  ORAL_EXAM_CAREERS,
  ORAL_EXAM_PROMPTS,
  getPromptsByCareer,
  evaluateOralAnswerLocally,
} from '@/lib/oralExamData';
import { OralExamSimulator } from '@/components/OralExamSimulator';
import { TrackingScripts, trackConversion } from '@/components/TrackingScripts';
import StartupInstitutionalPage from '@/app/startup/page';
import { POST as oralExamPost } from '@/app/api/oral-exam/route';
import { POST as generateQuestionPost } from '@/app/api/generate-question/route';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

vi.mock('next/script', () => ({
  __esModule: true,
  default: ({ id, src, dangerouslySetInnerHTML }: any) => (
    <script
      data-testid={id || 'next-script'}
      data-src={src || ''}
      dangerouslySetInnerHTML={dangerouslySetInnerHTML}
    />
  ),
}));

describe('Simulador de Prova Oral — Dados, Rubrica, API & UI', () => {
  it('cobre 6 carreiras com fase oral e 12 questões estruturadas', () => {
    expect(ORAL_EXAM_CAREERS).toHaveLength(6);
    expect(ORAL_EXAM_PROMPTS).toHaveLength(12);

    for (const career of ORAL_EXAM_CAREERS) {
      const prompts = getPromptsByCareer(career.id);
      expect(prompts.length).toBe(2);
      for (const p of prompts) {
        expect(p.expectedKeywords.length).toBeGreaterThanOrEqual(4);
        expect(p.legalBasis.length).toBeGreaterThanOrEqual(2);
        expect(p.modelAnswer.length).toBeGreaterThan(80);
      }
    }
  });

  it('avalia com nota aprovativa respostas técnicas completas e reprova respostas rasas', () => {
    const prompt = getPromptsByCareer('magistratura')[0];
    const strongAnswer =
      'Inicialmente, o estado de coisas inconstitucional reconhecido na ADPF 347 pelo STF configura violação massiva de direitos. Além disso, o diálogo institucional utiliza o processo estrutural para preservar o mínimo existencial frente à reserva do possível e à separação de poderes prevista no Art. 2º da CF/88. Portanto, o juiz pode determinar políticas públicas emergenciais.';

    const strongEval = evaluateOralAnswerLocally(prompt, strongAnswer, 90);
    expect(strongEval.passed).toBe(true);
    expect(strongEval.finalScore).toBeGreaterThanOrEqual(75);
    expect(strongEval.criteria).toHaveLength(4);
    expect(strongEval.matchedPoints.length).toBeGreaterThanOrEqual(5);

    const weakEval = evaluateOralAnswerLocally(prompt, 'Acho que o juiz pode mandar fazer isso sim.', 20);
    expect(weakEval.passed).toBe(false);
    expect(weakEval.finalScore).toBeLessThan(60);
    expect(weakEval.missedPoints.length).toBeGreaterThan(0);
  });

  it('bloqueia visitante aspirante via HardPaywallGate e renderiza simulador completo para assinante BLACK', () => {
    const lockedHtml = renderToStaticMarkup(<OralExamSimulator userPlan="aspirante" />);
    expect(lockedHtml).toContain('Simulador Cognitivo de Prova Oral');
    expect(lockedHtml).toContain('Garantia Incondicional 7 Dias');

    const unlockedHtml = renderToStaticMarkup(<OralExamSimulator userPlan="black" />);
    expect(unlockedHtml).toContain('Simulador de Prova Oral');
    expect(unlockedHtml).toContain('Magistratura');
    expect(unlockedHtml).toContain('Ministério Público');
    expect(unlockedHtml).toContain('Defensoria Pública');
    expect(unlockedHtml).toContain('Delegado');
    expect(unlockedHtml).toContain('Diplomacia (CACD)');
    expect(unlockedHtml).toContain('Cartórios');
    expect(unlockedHtml).toContain('Submeter Arguição à Banca IA');
  });

  it('executa POST /api/oral-exam e POST /api/generate-question com fallback determinístico válido', async () => {
    const oralReq = new Request('http://localhost:3000/api/oral-exam', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.41' },
      body: JSON.stringify({
        promptId: 'oral-del-1',
        transcript:
          'Inicialmente, segundo o art. 244 do CPP e o Tema 280 do STF, o mero nervosismo não configura fundada suspeita para busca pessoal nem autoriza violação da inviolabilidade domiciliar, tornando a prova ilícita.',
        durationSeconds: 70,
      }),
    });
    const oralRes = await oralExamPost(oralReq);
    const oralJson = await oralRes.json();
    expect(oralRes.status).toBe(200);
    expect(oralJson.success).toBe(true);
    expect(oralJson.data.passed).toBe(true);
    expect(oralJson.data.criteria).toHaveLength(4);

    const genReq = new Request('http://localhost:3000/api/generate-question', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.42' },
      body: JSON.stringify({
        banca: 'FGV',
        subject: 'Direito Administrativo',
        difficulty: 'Alta Maldade',
      }),
    });
    const genRes = await generateQuestionPost(genReq);
    const genJson = await genRes.json();
    expect(genRes.status).toBe(200);
    expect(genJson.success).toBe(true);
    expect(genJson.question.banca).toBe('FGV');
    expect(genJson.question.options.length).toBeGreaterThanOrEqual(2);
  });
});

describe('TrackingScripts — Meta Pixel, GTM, GA4, PostHog & Segurança XSS', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.NEXT_PUBLIC_META_PIXEL_ID = '123456789012345';
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-ARGUSTEST1';
    process.env.NEXT_PUBLIC_GTM_ID = 'GTM-ARGUS01';
    process.env.NEXT_PUBLIC_POSTHOG_KEY = 'phc_argus_test_key_1234567890';
    process.env.NEXT_PUBLIC_POSTHOG_HOST = 'https://us.i.posthog.com';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('renderiza Meta Pixel (fbevents.js), GTM (gtm.js), GA4 e PostHog com disable_session_recording: true', () => {
    const html = renderToStaticMarkup(<TrackingScripts />);

    expect(html).toContain('fbevents.js');
    expect(html).toContain("fbq('init', '123456789012345')");
    expect(html).toContain('GTM-ARGUS01');
    expect(html).toContain('G-ARGUSTEST1');
    expect(html).toContain('phc_argus_test_key_1234567890');
    expect(html).toContain('disable_session_recording: true');
  });

  it('rejeita IDs inválidos ou tentativas de injeção XSS nas variáveis de ambiente', () => {
    process.env.NEXT_PUBLIC_META_PIXEL_ID = "123');alert(1);//";
    process.env.NEXT_PUBLIC_GTM_ID = 'INVALID-ID';
    process.env.NEXT_PUBLIC_POSTHOG_KEY = 'not_a_phc_key';
    delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

    const html = renderToStaticMarkup(<TrackingScripts />);
    expect(html).toBe('');
  });

  it('despacha eventos de conversão para Meta Pixel, GA4, GTM dataLayer e PostHog', () => {
    const fbq = vi.fn();
    const gtag = vi.fn();
    const capture = vi.fn();
    (globalThis as any).window = {
      fbq,
      gtag,
      dataLayer: [],
      posthog: { capture },
    };

    trackConversion.purchase('tx-999', 97, 'lancamento');

    expect(fbq).toHaveBeenCalledWith(
      'track',
      'Purchase',
      expect.objectContaining({ value: 97, order_id: 'tx-999' })
    );
    expect(gtag).toHaveBeenCalledWith(
      'event',
      'purchase',
      expect.objectContaining({ transaction_id: 'tx-999' })
    );
    expect((globalThis as any).window.dataLayer).toContainEqual(
      expect.objectContaining({ event: 'purchase', transaction_id: 'tx-999' })
    );
    expect(capture).toHaveBeenCalledWith(
      'purchase',
      expect.objectContaining({ transaction_id: 'tx-999' })
    );

    delete (globalThis as any).window;
  });
});

describe('Site Institucional da Startup (/startup)', () => {
  it('renderiza proposta institucional completa, @argus_edu e sem métricas infladas', () => {
    const html = renderToStaticMarkup(<StartupInstitutionalPage />);
    expect(html).toContain('Argus Tecnologia Educacional');
    expect(html).toContain('Engenharia Cognitiva e IA');
    expect(html).toContain('Simulador de Prova Oral');
    expect(html).toContain('@argus_edu');
    expect(html).not.toContain('@argus_education');
    expect(html).not.toContain('25.000+');
  });
});
