import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextRequest } from 'next/server';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { INITIAL_EXAMS, INITIAL_METRICS } from '@/lib/examsCatalog';
import { BANCA_QUESTION_COUNTS, TOTAL_QUESTIONS_COUNT } from '@/lib/questions';
import { POST as checkoutPost } from '@/app/api/checkout/route';
import { LandingPricing } from '@/components/landing/LandingPricing';
import { Navbar } from '@/components/Navbar';
import { READY_CAROUSELS, READY_REELS } from '@/lib/marketingStudioData';
import { CarouselReelsStudio } from '@/components/marketing/CarouselReelsStudio';
import { reconcileConfirmedSubscriptionForUser } from '@/lib/subscriptionReconciler';

describe('Auditoria Completa 6 Dimensões — Validação de Melhorias', () => {
  beforeEach(() => {
    process.env.ARGUS_UNIT_TEST_CAPTCHA_BYPASS = 'true';
  });

  afterEach(() => {
    delete process.env.ARGUS_UNIT_TEST_CAPTCHA_BYPASS;
  });

  it('expande o banco oficial auditado para mais de 2.000 questões únicas nas 8 bancas', () => {
    expect(TOTAL_QUESTIONS_COUNT).toBeGreaterThanOrEqual(2000);
    expect(BANCA_QUESTION_COUNTS.Cebraspe).toBeGreaterThanOrEqual(200);
    expect(BANCA_QUESTION_COUNTS.FGV).toBeGreaterThanOrEqual(200);
    expect(BANCA_QUESTION_COUNTS.FCC).toBeGreaterThanOrEqual(200);
    expect(BANCA_QUESTION_COUNTS.Vunesp).toBeGreaterThanOrEqual(200);
    expect(BANCA_QUESTION_COUNTS.Cesgranrio).toBeGreaterThanOrEqual(200);
    expect(BANCA_QUESTION_COUNTS.IBFC).toBeGreaterThanOrEqual(150);
    expect(BANCA_QUESTION_COUNTS['Instituto AOCP']).toBeGreaterThanOrEqual(150);
    expect(BANCA_QUESTION_COUNTS.Quadrix).toBeGreaterThanOrEqual(150);
    console.info('[BANCA_QUESTION_COUNTS]:', JSON.stringify(BANCA_QUESTION_COUNTS));
  });

  it('mantém catálogo leve de editais desacoplado e íntegro para carregamento rápido', () => {
    expect(INITIAL_EXAMS.length).toBeGreaterThan(5);
    expect(INITIAL_METRICS.totalAnswered).toBe(0);
  });

  it('libera /_next/* no robots.ts para renderização SEO do Googlebot e inclui /edital no sitemap', () => {
    const robotsConfig = robots();
    const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules[0] : robotsConfig.rules;
    const disallowed = Array.isArray(rules.disallow) ? rules.disallow : [rules.disallow];
    expect(disallowed).not.toContain('/_next/*');

    const urls = sitemap().map((r) => r.url);
    expect(urls.some((u) => u.endsWith('/edital'))).toBe(true);
  });

  it('suporta checkout real por Cartão de Crédito retornando checkoutUrl segura sem PAN/CVV cru', async () => {
    const req = new NextRequest('http://localhost:3000/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.77' },
      body: JSON.stringify({
        planId: 'black',
        billingCycle: 'vitalicio',
        paymentMethod: 'card',
        installments: 12,
        userEmail: 'aprovado@exemplo.com',
        userName: 'Candidato Aprovado',
        cpfCnpj: '11144477735',
      }),
    });

    const res = await checkoutPost(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.paymentMethod).toBe('card');
    expect(data.amount).toBe(1497);
    expect(typeof data.checkoutUrl).toBe('string');
  });

  it('exibe matemática transparente de parcelas (12x de R$ 124,75 sem juros) e volume atualizado (2.600+) mantendo o design original', () => {
    const html = renderToStaticMarkup(<LandingPricing onSelectPlan={() => {}} />);
    expect(html).toContain('12x de R$ 124,75 sem juros');
    expect(html).not.toContain('12x de R$ 149,70');
    expect(html).toContain('2.600+');
  });

  it('renderiza o Estúdio de Carrosséis (1080×1350 PNG) com Logo Oficial, 3 blocos de armadilha e 8 slides prontos', () => {
    expect(READY_CAROUSELS.length).toBeGreaterThanOrEqual(4);
    expect(READY_CAROUSELS[0].slides.length).toBe(8);
    expect(READY_CAROUSELS[0].slides[1].kind).toBe('trap');
    expect(READY_CAROUSELS[0].slides[1].examQuote).toContain('peculato-furto');
    expect(READY_CAROUSELS[0].slides[1].legalBase).toContain('Art. 312');
    expect(READY_REELS.length).toBeGreaterThanOrEqual(4);
    const html = renderToStaticMarkup(<CarouselReelsStudio />);
    expect(html).toContain('Estúdio de Carrosséis (1080×1350 PNG)');
    expect(html).toContain('Logo Argus — Acelerador Cognitivo');
    expect(html).toContain('Baixar Todos os 8 Slides em PNG (1080×1350)');
    expect(html).toContain('@argus_edu');
  });

  it('renderiza o novo seletor de abas segmentado com sub-barra contextual em 1 clique e busca rápida', () => {
    const html = renderToStaticMarkup(
      <Navbar
        activeTab="simulator"
        setActiveTab={() => {}}
        streakDays={0}
        plan="aspirante"
        onOpenPricing={() => {}}
        onOpenCopilot={() => {}}
        theme="light"
      />
    );
    expect(html).toContain('Simulador de Questões');
    expect(html).toContain('Meus Erros para Revisar');
    expect(html).toContain('Todas as abas (Ctrl+K)');
    expect(html).not.toContain('animate-bounce');
  });

  it('reconcilia pagamento confirmado previamente pelo mesmo e-mail ao criar conta ou logar', async () => {
    const upserts: any[] = [];
    const txUpdates: any[] = [];
    const mockServiceClient: any = {
      from: (table: string) => {
        if (table === 'profiles') {
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: async () => ({
                  data: { subscription_tier: 'aspirante', subscription_status: 'inactive' },
                }),
              }),
            }),
            upsert: async (payload: any) => {
              upserts.push(payload);
              return { error: null };
            },
          };
        }
        if (table === 'transactions') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  order: () => ({
                    limit: () => ({
                      maybeSingle: async () => ({ data: null }),
                    }),
                  }),
                }),
                ilike: () => ({
                  order: () => ({
                    limit: () => ({
                      maybeSingle: async () => ({
                        data: { id: 'pay_123456', plan_id: 'pro' },
                      }),
                    }),
                  }),
                }),
              }),
            }),
            update: (payload: any) => ({
              eq: () => ({
                is: async () => {
                  txUpdates.push(payload);
                  return { error: null };
                },
              }),
            }),
          };
        }
        return {};
      },
    };

    const result = await reconcileConfirmedSubscriptionForUser(
      mockServiceClient,
      'user-uuid-999',
      'CompradorPreCadastro@gmail.com'
    );
    expect(result.isActivePaid).toBe(true);
    expect(result.plan).toBe('pro');
    expect(upserts[0]?.subscription_tier).toBe('pro');
    expect(upserts[0]?.subscription_status).toBe('active');
    expect(txUpdates[0]?.user_id).toBe('user-uuid-999');
  });
});
