import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  getGeminiCandidateModels,
  DEFAULT_GEMINI_MODEL,
  extractGeminiTextFromResponse,
  parseGeminiJsonPayload,
} from '@/lib/geminiModels';
import { detectPhishingDomain } from '@/lib/securitySanitizer';
import { getPublicAppUrl } from '@/lib/appUrl';

let insertCompleted = false;
let simulateUuidErrorOnce = false;
const insertPayloads: any[] = [];
const resetPasswordCalls: Array<{ email: string; opts?: { redirectTo?: string } }> = [];

vi.mock('@/lib/supabase', () => ({
  isSupabaseConfigured: () => true,
  isSupabaseServiceRoleConfigured: () => true,
  getSupabase: () => ({
    auth: {
      resetPasswordForEmail: async (email: string, opts?: { redirectTo?: string }) => {
        resetPasswordCalls.push({ email, opts });
        return { data: {}, error: null };
      },
    },
  }),
  getSupabaseServiceRole: () => ({
    from: () => ({
      insert: (payload: any) => {
        const executeInsert = async () => {
          await new Promise((resolve) => setTimeout(resolve, 15));
          insertPayloads.push(payload);
          if (simulateUuidErrorOnce && payload?.id) {
            simulateUuidErrorOnce = false;
            return { error: { message: 'invalid input syntax for type uuid' } };
          }
          insertCompleted = true;
          return {
            error: null,
            data: { id: payload?.id || '11111111-1111-4111-8111-111111111111' },
          };
        };
        return {
          then: (resolve: (val: any) => any, reject?: (err: any) => any) =>
            executeInsert().then(resolve, reject),
          select: () => ({
            maybeSingle: () => executeInsert(),
          }),
        };
      },
    }),
  }),
}));

import { POST as leadsPost } from '@/app/api/leads/route';
import { POST as betaTestersPost } from '@/app/api/admin/beta-testers/route';
import { POST as forgotPasswordPost } from '@/app/api/auth/forgot-password/route';
import { middleware } from '@/middleware';

describe('Gemini Fallback Chain, Domínio Oficial, Beta Testers & Persistência de Leads', () => {
  const originalGeminiModel = process.env.GEMINI_MODEL;
  const originalAppUrl = process.env.NEXT_PUBLIC_APP_URL;
  const originalVercelFlag = process.env.VERCEL;
  const originalVercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

  beforeEach(() => {
    delete process.env.GEMINI_MODEL;
    delete process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.VERCEL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    insertCompleted = false;
    simulateUuidErrorOnce = false;
    insertPayloads.length = 0;
    resetPasswordCalls.length = 0;
  });

  afterEach(() => {
    if (originalGeminiModel !== undefined) process.env.GEMINI_MODEL = originalGeminiModel;
    else delete process.env.GEMINI_MODEL;
    if (originalAppUrl !== undefined) process.env.NEXT_PUBLIC_APP_URL = originalAppUrl;
    else delete process.env.NEXT_PUBLIC_APP_URL;
    if (originalVercelFlag !== undefined) process.env.VERCEL = originalVercelFlag;
    else delete process.env.VERCEL;
    if (originalVercelProdUrl !== undefined) {
      process.env.VERCEL_PROJECT_PRODUCTION_URL = originalVercelProdUrl;
    } else {
      delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    }
  });

  it('1. getGeminiCandidateModels inicia com gemini-4-hydrogen (Free Tier), filtra paid-only (carbon) e respeita gemini-3.8-flash', () => {
    expect(DEFAULT_GEMINI_MODEL).toBe('gemini-4-hydrogen');
    expect(getGeminiCandidateModels()[0]).toBe('gemini-4-hydrogen');
    expect(getGeminiCandidateModels('none')[0]).toBe('gemini-4-hydrogen');
    // Caso um ambiente legado tente passar modelo paid-only (ex.: gemini-4-carbon), o filtro mantém apenas modelos Free Tier
    expect(getGeminiCandidateModels('gemini-4-carbon')).not.toContain('gemini-4-carbon');

    process.env.GEMINI_MODEL = 'gemini-3.8-flash';
    const models = getGeminiCandidateModels('gemini-3.8-flash');
    expect(models[0]).toBe('gemini-3.8-flash');
    expect(new Set(models).size).toBe(models.length);
    expect(models).toContain('gemini-4-hydrogen');
    expect(models).toContain('gemini-3.6-flash');
  });

  it('1b. extractGeminiTextFromResponse ignora blocos thought:true e parseGeminiJsonPayload remove cercas markdown', () => {
    const mockGeminiThinkingPayload = {
      candidates: [
        {
          content: {
            parts: [
              { thought: true, text: 'Raciocínio interno que quebraria JSON.parse...' },
              { text: '```json\n{"errorType":"pegadinha_banca","feedback":"Inversão de prazo."}\n```' },
            ],
          },
        },
      ],
    };

    const extracted = extractGeminiTextFromResponse(mockGeminiThinkingPayload);
    expect(extracted).not.toContain('Raciocínio interno');

    const parsed = parseGeminiJsonPayload<{ errorType: string; feedback: string }>(extracted);
    expect(parsed.errorType).toBe('pegadinha_banca');
    expect(parsed.feedback).toBe('Inversão de prazo.');
  });

  it('2. detectPhishingDomain reconhece https://argus-edu.vercel.app como domínio legítimo', () => {
    const check = detectPhishingDomain('https://argus-edu.vercel.app');
    expect(check.isPhishing).toBe(false);
  });

  it('3. POST /api/leads aguarda a persistência no Supabase antes de responder 200', async () => {
    const req = new NextRequest('https://argus-edu.vercel.app/api/leads', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': '203.0.113.42',
      },
      body: JSON.stringify({
        name: 'Candidato Teste',
        email: 'candidato@exemplo.com',
        editalSlug: 'inss-tecnico-seguro-social-2026',
        examTitle: 'INSS 2026',
      }),
    });

    const res = await leadsPost(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.persisted).toBe(true);
    expect(insertCompleted).toBe(true);
    expect(insertPayloads).toHaveLength(1);
    expect(insertPayloads[0].target_edital).toBe('inss-tecnico-seguro-social-2026');
  });

  it('3b. POST /api/leads faz retry automático sem id se o Supabase exigir coluna UUID', async () => {
    simulateUuidErrorOnce = true;

    const req = new NextRequest('https://argus-edu.vercel.app/api/leads', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': '203.0.113.43',
      },
      body: JSON.stringify({
        name: 'Candidato UUID',
        email: 'uuid.retry@exemplo.com',
        editalSlug: 'inss-tecnico-seguro-social-2026',
        examTitle: 'INSS 2026',
      }),
    });

    const res = await leadsPost(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.persisted).toBe(true);
    expect(json.leadId).toBe('11111111-1111-4111-8111-111111111111');
    expect(insertPayloads).toHaveLength(2);
    expect(insertPayloads[0].id).toBeDefined();
    expect(insertPayloads[1].id).toBeUndefined();
  });

  it('4. getPublicAppUrl ignora localhost em produção na Vercel e usa argus-edu.vercel.app', () => {
    process.env.VERCEL = '1';
    process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
    expect(getPublicAppUrl()).toBe('https://argus-edu.vercel.app');

    process.env.NEXT_PUBLIC_APP_URL = 'https://argus-edu.vercel.app/';
    expect(getPublicAppUrl()).toBe('https://argus-edu.vercel.app');
  });

  it('5. POST /api/admin/beta-testers bloqueia requisições não autenticadas com 401', async () => {
    const req = new Request('https://argus-edu.vercel.app/api/admin/beta-testers', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'beta@teste.com', plan: 'pro' }),
    });
    const res = await betaTestersPost(req);
    expect(res.status).toBe(401);
  });

  it('6. POST /api/auth/forgot-password aponta redirectTo para /redefinir-senha sem vazar localhost na Vercel', async () => {
    process.env.VERCEL = '1';
    process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';

    const req = new Request('https://argus-edu.vercel.app/api/auth/forgot-password', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': '203.0.113.99',
      },
      body: JSON.stringify({
        email: 'aluno.reset@exemplo.com',
        turnstileToken: 'valid-turnstile-token-for-unit-test',
      }),
    });

    const res = await forgotPasswordPost(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(resetPasswordCalls).toHaveLength(1);
    expect(resetPasswordCalls[0].email).toBe('aluno.reset@exemplo.com');
    expect(resetPasswordCalls[0].opts?.redirectTo).toBe('https://argus-edu.vercel.app/redefinir-senha');
  });

  it('7. middleware permite acesso público às rotas /redefinir-senha, /reset-password e /auth/callback', async () => {
    for (const path of ['/redefinir-senha', '/reset-password', '/auth/callback?type=recovery']) {
      const req = new NextRequest(`https://argus-edu.vercel.app${path}`, {
        headers: { 'x-forwarded-for': '203.0.113.101' },
      });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    }
  });
});
