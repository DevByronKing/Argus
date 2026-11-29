import { NextResponse } from 'next/server';
import { assertServerAdmin } from '@/lib/adminAuth';
import { getSupabaseServiceRole, isSupabaseServiceRoleConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const adminCheck = await assertServerAdmin(request, '/api/admin/catalog');
  if (!adminCheck.authorized) {
    return NextResponse.json(
      { success: false, error: adminCheck.error || 'Acesso administrativo negado.' },
      { status: adminCheck.status }
    );
  }

  if (!isSupabaseServiceRoleConfigured()) {
    return NextResponse.json(
      { success: false, error: 'SUPABASE_SERVICE_ROLE_KEY não configurada no servidor.' },
      { status: 503 }
    );
  }

  const supabase = getSupabaseServiceRole();
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Cliente Supabase indisponível.' }, { status: 503 });
  }

  const [{ data: editais, error: errE }, { data: news, error: errN }] = await Promise.all([
    supabase.from('global_exam_notices').select('*').order('updated_at', { ascending: false }),
    supabase.from('concursos_news').select('*').order('published_at', { ascending: false }).limit(150),
  ]);

  if (errE || errN) {
    return NextResponse.json(
      {
        success: false,
        error: errE?.message || errN?.message || 'Erro ao consultar catálogo no Supabase.',
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    editais: editais || [],
    news: news || [],
  });
}

export async function POST(request: Request) {
  const adminCheck = await assertServerAdmin(request, '/api/admin/catalog');
  if (!adminCheck.authorized) {
    return NextResponse.json(
      { success: false, error: adminCheck.error || 'Acesso administrativo negado.' },
      { status: adminCheck.status }
    );
  }

  if (!isSupabaseServiceRoleConfigured()) {
    return NextResponse.json(
      { success: false, error: 'SUPABASE_SERVICE_ROLE_KEY não configurada no servidor.' },
      { status: 503 }
    );
  }

  const supabase = getSupabaseServiceRole();
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Cliente Supabase indisponível.' }, { status: 503 });
  }

  try {
    const body = await request.json();
    const { type, item } = body || {};

    if (!item || typeof item !== 'object' || !item.id || !item.title) {
      return NextResponse.json(
        { success: false, error: 'Payload inválido: informe { type: "edital" | "news", item: { id, title, ... } }.' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();

    if (type === 'edital') {
      const record = {
        id: String(item.id),
        slug: String(item.slug || item.id).toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        title: String(item.title),
        institution: String(item.institution || 'Órgão Público'),
        banca: String(item.banca || 'A definir'),
        role: String(item.role || 'Analista / Técnico'),
        career: String(item.career || 'geral'),
        salary: item.salary ? String(item.salary) : null,
        vacancies: Number(item.vacancies) || 0,
        exam_date: item.exam_date || item.examDate || null,
        days_remaining: item.days_remaining ?? item.daysRemaining ?? null,
        status: String(item.status || 'previsto'),
        pdf_file_name: item.pdf_file_name || item.pdfFileName || null,
        official_notice_url: item.official_notice_url || item.officialNoticeUrl || null,
        subjects: Array.isArray(item.subjects) ? item.subjects : [],
        is_active: item.is_active !== false,
        source: String(item.source || 'admin'),
        updated_at: now,
      };

      const { data, error } = await supabase
        .from('global_exam_notices')
        .upsert(record, { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, type: 'edital', data });
    }

    if (type === 'news') {
      const record = {
        id: String(item.id),
        title: String(item.title),
        institution: String(item.institution || 'Concurso Público'),
        banca: String(item.banca || 'A definir'),
        role: String(item.role || 'Diversos'),
        salary: String(item.salary || 'A definir'),
        vacancies: String(item.vacancies || 'A definir'),
        education_level: String(item.education_level || item.educationLevel || 'Superior'),
        status: String(item.status || 'previsto'),
        category: String(item.category || 'administrativa'),
        registration_period: item.registration_period || item.registrationPeriod || null,
        exam_date: item.exam_date || item.examDate || null,
        official_notice_url: item.official_notice_url || item.officialNoticeUrl || null,
        source_url: item.source_url || item.sourceUrl || null,
        source_name: String(item.source_name || item.sourceName || 'Argus Curadoria'),
        location: String(item.location || 'Nacional'),
        scope: String(item.scope || 'Nacional'),
        region: String(item.region || 'Nacional'),
        state_code: item.state_code || item.stateCode || null,
        matched_edital_id: item.matched_edital_id || item.matchedEditalId || null,
        key_highlights: Array.isArray(item.key_highlights || item.keyHighlights)
          ? (item.key_highlights || item.keyHighlights)
          : ['Curadoria oficial Argus'],
        published_at: item.published_at || now,
        is_active: item.is_active !== false,
        updated_at: now,
      };

      const { data, error } = await supabase
        .from('concursos_news')
        .upsert(record, { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, type: 'news', data });
    }

    return NextResponse.json(
      { success: false, error: 'Parâmetro "type" deve ser "edital" ou "news".' },
      { status: 400 }
    );
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Erro ao salvar catálogo.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const adminCheck = await assertServerAdmin(request, '/api/admin/catalog');
  if (!adminCheck.authorized) {
    return NextResponse.json(
      { success: false, error: adminCheck.error || 'Acesso administrativo negado.' },
      { status: adminCheck.status }
    );
  }

  const supabase = getSupabaseServiceRole();
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Cliente Supabase indisponível.' }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const id = searchParams.get('id');

  if (!id || (type !== 'edital' && type !== 'news')) {
    return NextResponse.json(
      { success: false, error: 'Informe ?type=edital|news&id=<id>.' },
      { status: 400 }
    );
  }

  const table = type === 'edital' ? 'global_exam_notices' : 'concursos_news';
  const { error } = await supabase
    .from(table)
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, id, deactivated: true });
}
