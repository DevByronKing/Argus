import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServiceRole, isSupabaseConfigured } from '@/lib/supabase';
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

    // 2. Persistência no Supabase (aguardada em Serverless para não abortar antes de gravar)
    if (isSupabaseConfigured()) {
      const client = getSupabaseServiceRole();
      if (client) {
        try {
          const { error } = await client.from('leads').insert({
            id: lead.id,
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            target_edital: lead.editalSlug,
            created_at: lead.createdAt,
          });
          if (error) {
            console.warn('Aviso Supabase (leads insert):', error.message);
          }
        } catch (dbErr: any) {
          console.warn('Aviso Supabase (leads insert exception):', dbErr?.message || dbErr);
        }
      }
    }

    // 3. Obter dados do edital para retorno imediato do material
    const edital = getEditalBySlug(editalSlug);

    return NextResponse.json({
      success: true,
      message: 'Cadastro realizado com sucesso! Seu material está pronto para download.',
      leadId: lead.id,
      editalTitle: edital?.title || examTitle,
      downloadReady: true,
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
    if (isSupabaseConfigured()) {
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
              totalLeads: typeof count === 'number' ? count : data.length,
              leads: data,
            });
          }
          if (error) {
            console.warn('Aviso Supabase (leads select):', error.message);
          }
        } catch (dbErr: any) {
          console.warn('Aviso Supabase (leads select exception):', dbErr?.message || dbErr);
        }
      }
    }

    return NextResponse.json({
      success: true,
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
