import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { getGeminiCandidateModels, DEFAULT_GEMINI_MODEL } from '@/lib/geminiModels';
import { detectPhishingDomain } from '@/lib/securitySanitizer';
import { getPublicAppUrl } from '@/lib/appUrl';

let insertCompleted = false;
let simulateUuidErrorOnce = false;
const insertPayloads: any[] = [];

vi.mock('@/lib/supabase', () => ({
  isSupabaseConfigured: () => true,
  isSupabaseServiceRoleConfigured: () => true,
  getSupabase: () => null,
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

  it('1. getGeminiCandidateModels inicia com gemini-3.6-flash, respeita GEMINI_MODEL e remove duplicatas', () => {
    expect(DEFAULT_GEMINI_MODEL).toBe('gemini-3.6-flash');
    expect(getGeminiCandidateModels()[0]).toBe('gemini-3.6-flash');

    process.env.GEMINI_MODEL = 'gemini-3.8-flash';
    const models = getGeminiCandidateModels('gemini-3.8-flash');
    expect(models[0]).toBe('gemini-3.8-flash');
    expect(new Set(models).size).toBe(models.length);
    expect(models).toContain('gemini-3.6-flash');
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
});
