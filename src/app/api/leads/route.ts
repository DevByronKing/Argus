import { NextRequest, NextResponse } from 'next/server';
import {
  getSupabase,
  getSupabaseServiceRole,
  isSupabaseConfigured,
  isSupabaseServiceRoleConfigured,
} from '@/lib/supabase';
import { getEditalBySlug } from '@/lib/editaisCatalog';
import { checkRateLimit, getClientIp } from '@/lib/rateLimiter';
import { inspectSafeInput } from '@/lib/securitySanitizer';

export const dynamic = 'force-dynamic';

export interface LeadRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  editalSlug: string;
  examTitle: string;
  createdAt: string;
}

// Store em memória para fallback resiliente
const globalLeads: LeadRecord[] = [];

async function persistLeadToSupabase(
  lead: LeadRecord
): Promise<{ persisted: boolean; leadId: string; warning?: string }> {
  if (!isSupabaseConfigured()) {
    return {
      persisted: false,
      leadId: lead.id,
      warning: 'Supabase não configurado no ambiente.',
    };
  }

  const basePayload = {
    name: lead.name,
    email: lead.email,
    phone: lead.phone ?? null,
    target_edital: lead.editalSlug,
    created_at: lead.createdAt,
  };

  const tryClientInsert = async (client: NonNullable<ReturnType<typeof getSupabaseServiceRole>>) => {
    const firstAttempt = await client.from('leads').insert({
      id: lead.id,
      ...basePayload,
    });

    if (!firstAttempt.error) {
      return { ok: true as const, id: lead.id };
    }

    const msg = firstAttempt.error.message || '';
    const isUuidError = /uuid|invalid input syntax/i.test(msg);
    if (isUuidError) {
      const retryAttempt = await client
        .from('leads')
        .insert(basePayload)
        .select('id')
        .maybeSingle();

      if (!retryAttempt.error) {
        const returnedId =
          retryAttempt.data && typeof (retryAttempt.data as { id?: string }).id === 'string'
            ? (retryAttempt.data as { id: string }).id
            : lead.id;
        return { ok: true as const, id: returnedId };
      }
      return { ok: false as const, errorMessage: retryAttempt.error.message };
    }

    return { ok: false as const, errorMessage: msg };
  };

  let lastError = 'Cliente Supabase indisponível.';

  const primaryClient = getSupabaseServiceRole();
  if (primaryClient) {
    try {
      const res = await tryClientInsert(primaryClient);
      if (res.ok) {
        return { persisted: true, leadId: res.id };
      }
      lastError = res.errorMessage;
    } catch (err: any) {
      lastError = err?.message || String(err);
    }
  }

  // Fallback para cliente anônimo caso service_role falhe (usa policy "Public anonymous insert for leads")
  if (isSupabaseServiceRoleConfigured()) {
    const anonClient = getSupabase();
    if (anonClient) {
      try {
        const anonRes = await tryClientInsert(anonClient);
        if (anonRes.ok) {
          return { persisted: true, leadId: anonRes.id };
        }
        lastError = anonRes.errorMessage || lastError;
      } catch (err: any) {
        lastError = err?.message || lastError;
      }
    }
  }

  console.error('[leads] Falha ao persistir em public.leads:', lastError);
  return {
    persisted: false,
    leadId: lead.id,
    warning: `Falha ao persistir em public.leads: ${lastError}`,
  };
}

export async function POST(req: NextRequest) {
  try {
    // 0. Rate limiting contra flood de submissões
    const ip = getClientIp(req);
    const { allowed, resetTime } = checkRateLimit(`lead_${ip}`, 10, 60000);
    if (!allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Limite de cadastros excedido temporariamente. Tente novamente em 1 minuto.',
          retryAfterSeconds: Math.ceil((resetTime - Date.now()) / 1000),
        },
        { status: 429 }
      );
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Payload JSON inválido ou malformado.' },
        { status: 400 }
      );
    }

    // Validação de Segurança contra SQL Injection e XSS
    const safetyCheck = inspectSafeInput(body);
    if (!safetyCheck.isSafe) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Entrada rejeitada por motivos de segurança (${safetyCheck.threatType}).`,
          code: 'PAYLOAD_UNSAFE'
        },
        { status: 400 }
      );
    }

    const { name, email, phone, editalSlug, examTitle } = body || {};

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'E-mail inválido. Forneça um e-mail válido.' },
        { status: 400 }
      );
    }

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: 'Nome é obrigatório e deve ter no mínimo 2 caracteres.' },
        { status: 400 }
      );
    }

    const randBuf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(randBuf);
    const lead: LeadRecord = {
      id: `lead_${Date.now()}_${randBuf[0].toString(36).slice(0, 5)}`,
      name: name.trim().slice(0, 100),
      email: email.trim().toLowerCase().slice(0, 120),
      phone: phone && typeof phone === 'string' ? phone.trim().slice(0, 20) : undefined,
      editalSlug: editalSlug || 'geral',
      examTitle: examTitle || 'Concurso Geral',
      createdAt: new Date().toISOString(),
    };

    // 1. Armazenamento em memória
    globalLeads.push(lead);

    // 2. Persistência no Supabase com diagnóstico real e fallback
    const persistenceResult = await persistLeadToSupabase(lead);

    // 3. Obter dados do edital para retorno imediato do material
    const edital = getEditalBySlug(editalSlug);

    return NextResponse.json({
      success: true,
      message: 'Cadastro realizado com sucesso! Seu material está pronto para download.',
      leadId: persistenceResult.leadId,
      editalTitle: edital?.title || examTitle,
      downloadReady: true,
      persisted: persistenceResult.persisted,
      ...(persistenceResult.warning ? { persistenceWarning: persistenceResult.warning } : {}),
    });
  } catch (error: any) {
    console.error('Erro ao processar lead:', error);
    return NextResponse.json(
      { success: false, error: 'Falha interna ao processar registro de lead.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  // Proteção de PII (Personally Identifiable Information)
  // Apenas contagem e resumo anônimo são públicos; PII completa requer validação admin no servidor
  const { assertServerAdmin } = await import('@/lib/adminAuth');
  const adminCheck = await assertServerAdmin(req, '/api/leads');

  if (adminCheck.authorized) {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        success: true,
        source: 'memory',
        warning: 'Supabase não configurado no ambiente.',
        totalLeads: globalLeads.length,
        leads: globalLeads.slice(-50),
      });
    }

    const hasServiceRole = isSupabaseServiceRoleConfigured();
    const client = getSupabaseServiceRole();
    if (client) {
      try {
        const { data, error, count } = await client
          .from('leads')
          .select('id, name, email, phone, target_edital, created_at', { count: 'exact' })
          .order('created_at', { ascending: false })
          .limit(50);

        if (!error && Array.isArray(data)) {
          return NextResponse.json({
            success: true,
            source: 'supabase',
            ...( !hasServiceRole && data.length === 0
              ? { warning: 'SUPABASE_SERVICE_ROLE_KEY ausente — leitura de public.leads pode ser bloqueada por RLS.' }
              : {}),
            totalLeads: typeof count === 'number' ? count : data.length,
            leads: data,
          });
        }
        if (error) {
          console.warn('Aviso Supabase (leads select):', error.message);
          return NextResponse.json({
            success: true,
            source: 'memory',
            warning: !hasServiceRole
              ? `SUPABASE_SERVICE_ROLE_KEY ausente — leitura de public.leads bloqueada (${error.message}).`
              : `Erro ao consultar public.leads: ${error.message}`,
            totalLeads: globalLeads.length,
            leads: globalLeads.slice(-50),
          });
        }
      } catch (dbErr: any) {
        const errMsg = dbErr?.message || String(dbErr);
        console.warn('Aviso Supabase (leads select exception):', errMsg);
        return NextResponse.json({
          success: true,
          source: 'memory',
          warning: `Erro ao consultar public.leads: ${errMsg}`,
          totalLeads: globalLeads.length,
          leads: globalLeads.slice(-50),
        });
      }
    }

    return NextResponse.json({
      success: true,
      source: 'memory',
      warning: !hasServiceRole
        ? 'SUPABASE_SERVICE_ROLE_KEY ausente — leitura de public.leads pode ser bloqueada por RLS.'
        : 'Cliente Supabase indisponível.',
      totalLeads: globalLeads.length,
      leads: globalLeads.slice(-50),
    });
  }

  // Resposta pública anonimizada (zero vazamento de e-mails e telefones)
  return NextResponse.json({
    success: true,
    totalLeads: globalLeads.length,
    recentOverview: globalLeads.slice(-5).map((l) => ({
      id: l.id,
      editalSlug: l.editalSlug,
      examTitle: l.examTitle,
      createdAt: l.createdAt,
    })),
  });
}
