import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as supabaseModule from '@/lib/supabase';
import { sanitizeRelativeRedirectPath } from '@/lib/securitySanitizer';
import { clearQuestionsCatalogCache } from '@/lib/questionsCache';
import { POST as editalPost } from '@/app/api/edital/route';
import { POST as editalJobsPost } from '@/app/api/edital/jobs/route';
import { GET as questionsGet } from '@/app/api/questions/route';

describe('Checklist de Segurança (20 Itens)', () => {
  beforeEach(() => {
    clearQuestionsCatalogCache();
    vi.restoreAllMocks();
  });

  it('Items 4 & 8: supabase/schema.sql habilita RLS em todas as tabelas e bloqueia INSERT/UPDATE privilegiado em profiles', () => {
    const schemaPath = path.resolve(process.cwd(), 'supabase/schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');

    expect(sql).toContain("subscription_status TEXT DEFAULT 'inactive'");
    expect(sql).toContain('BEFORE INSERT OR UPDATE ON public.profiles');
    expect(sql).toContain('SECURITY DEFINER SET search_path = public');
    expect(sql).not.toMatch(/CREATE POLICY "Users can manage their own profile" ON public\.profiles\s+FOR ALL/i);
    expect(sql).toContain('CREATE POLICY "Users can view their own profile" ON public.profiles');
    expect(sql).toContain('CREATE POLICY "Users can insert their own profile" ON public.profiles');
    expect(sql).toContain('CREATE POLICY "Users can update their own profile" ON public.profiles');
    expect(sql).not.toContain('current_user NOT IN');
    expect(sql).toContain('REVOKE ALL ON FUNCTION public.increment_rate_limit(TEXT, INT, BIGINT) FROM PUBLIC, anon, authenticated');
    expect(sql).toContain('GRANT EXECUTE ON FUNCTION public.increment_rate_limit(TEXT, INT, BIGINT) TO service_role');
    expect(sql).toContain('id UUID DEFAULT gen_random_uuid() PRIMARY KEY');
    expect(sql).toMatch(/CREATE POLICY "Public anonymous insert for leads" ON public\.leads\s+FOR INSERT TO anon/i);
  });

  it('Item 16: POST /api/edital rejeita executável disfarçado de PDF e extensão dupla com HTTP 400', async () => {
    const mzBase64 = Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00]).toString('base64');
    const fakePdfReq = new Request('http://localhost:3000/api/edital', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '198.51.100.10',
      },
      body: JSON.stringify({
        examTitle: 'Edital Malicioso',
        pdfFileName: 'edital.pdf',
        pdfBase64: `data:application/pdf;base64,${mzBase64}`,
      }),
    });

    const resFake = await editalPost(fakePdfReq);
    const jsonFake = await resFake.json();
    expect(resFake.status).toBe(400);
    expect(jsonFake.code).toBe('INVALID_UPLOAD_FILE');

    const validPdfHeaderBase64 = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj').toString('base64');
    const doubleExtReq = new Request('http://localhost:3000/api/edital', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '198.51.100.11',
      },
      body: JSON.stringify({
        examTitle: 'Edital Dupla Extensão',
        pdfFileName: 'edital.pdf.exe',
        pdfBase64: validPdfHeaderBase64,
      }),
    });

    const resDouble = await editalPost(doubleExtReq);
    const jsonDouble = await resDouble.json();
    expect(resDouble.status).toBe(400);
    expect(jsonDouble.code).toBe('INVALID_UPLOAD_FILE');

    const jobDoubleExtReq = new Request('http://localhost:3000/api/edital/jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '198.51.100.12',
      },
      body: JSON.stringify({
        examTitle: 'Job Dupla Extensão',
        pdfFileName: 'edital.pdf.sh',
      }),
    });
    const resJobDouble = await editalJobsPost(jobDoubleExtReq);
    expect(resJobDouble.status).toBe(400);
  });

  it('Item 15: sanitizeRelativeRedirectPath bloqueia open redirects, javascript: e CRLF', () => {
    expect(sanitizeRelativeRedirectPath('/redefinir-senha')).toBe('/redefinir-senha');
    expect(sanitizeRelativeRedirectPath('/edital/pf-2026?tab=ciclo')).toBe('/edital/pf-2026?tab=ciclo');
    expect(sanitizeRelativeRedirectPath('//evil.com')).toBe('/');
    expect(sanitizeRelativeRedirectPath('/\\evil.com')).toBe('/');
    expect(sanitizeRelativeRedirectPath('https://evil.com/phish')).toBe('/');
    expect(sanitizeRelativeRedirectPath('javascript:alert(1)')).toBe('/');
    expect(sanitizeRelativeRedirectPath('/ok\r\nSet-Cookie: hacked=1')).toBe('/');
  });

  it('Item 17: GET /api/questions não vaza detalhes crus de erro interno do banco', async () => {
    vi.spyOn(supabaseModule, 'isSupabaseConfigured').mockImplementation(() => {
      throw new Error('FATAL: password authentication failed for internal db host 10.0.0.42');
    });

    const res = await questionsGet(new NextRequest('http://localhost/api/questions'));
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe('Falha ao buscar questões.');
    expect(JSON.stringify(json)).not.toContain('10.0.0.42');
    expect(JSON.stringify(json)).not.toContain('FATAL');
  });
});
