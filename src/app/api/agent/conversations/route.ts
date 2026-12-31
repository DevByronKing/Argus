import { NextResponse } from 'next/server';
import { resolveServerUserSession } from '@/lib/serverSession';
import { getSupabaseServiceRole, isSupabaseConfigured } from '@/lib/supabase';
import { resolveAgentCorsHeaders } from '@/modules/agent-core';

export async function OPTIONS(req: Request) {
  const corsHeaders = resolveAgentCorsHeaders(req.headers.get('origin'));
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(req: Request) {
  const corsHeaders = resolveAgentCorsHeaders(req.headers.get('origin'));

  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { success: true, conversations: [], mode: 'local_dev' },
        { status: 200, headers: corsHeaders }
      );
    }

    const session = await resolveServerUserSession(req, '/api/agent/conversations');
    if (!session.authenticated || !session.userId) {
      return NextResponse.json(
        { success: false, code: 'UNAUTHORIZED', error: 'Autenticação necessária para listar conversas.' },
        { status: 401, headers: corsHeaders }
      );
    }

    const serviceClient = getSupabaseServiceRole();
    if (!serviceClient) {
      return NextResponse.json(
        { success: true, conversations: [], mode: 'no_service_role' },
        { status: 200, headers: corsHeaders }
      );
    }

    const { data, error } = await serviceClient
      .from('agent_conversations')
      .select('id, app_origin, title, exam_context, created_at, updated_at')
      .eq('user_id', session.userId)
      .eq('is_deleted', false)
      .order('updated_at', { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json(
        { success: false, error: 'Falha ao carregar histórico de conversas.' },
        { status: 500, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { success: true, conversations: data || [] },
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    console.error('GET /api/agent/conversations error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro interno ao consultar conversas.' },
      { status: 500, headers: corsHeaders }
    );
  }
}

/**
 * Arquiva uma conversa exclusivamente via Soft Delete (nunca executa DELETE físico).
 */
export async function DELETE(req: Request) {
  const corsHeaders = resolveAgentCorsHeaders(req.headers.get('origin'));

  try {
    const url = new URL(req.url);
    let id = url.searchParams.get('id')?.trim() || '';

    if (!id) {
      try {
        const body = (await req.json()) as Record<string, unknown>;
        if (typeof body?.id === 'string') id = body.id.trim();
      } catch {
        // Sem corpo JSON
      }
    }

    if (!id) {
      return NextResponse.json(
        { success: false, code: 'ID_REQUIRED', error: 'Informe o identificador da conversa.' },
        { status: 400, headers: corsHeaders }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { success: true, id, softDeleted: true, mode: 'local_dev' },
        { status: 200, headers: corsHeaders }
      );
    }

    const session = await resolveServerUserSession(req, '/api/agent/conversations');
    if (!session.authenticated || !session.userId) {
      return NextResponse.json(
        { success: false, code: 'UNAUTHORIZED', error: 'Autenticação necessária para arquivar conversas.' },
        { status: 401, headers: corsHeaders }
      );
    }

    const serviceClient = getSupabaseServiceRole();
    if (!serviceClient) {
      return NextResponse.json(
        { success: false, error: 'Serviço de banco indisponível.' },
        { status: 503, headers: corsHeaders }
      );
    }

    const { error } = await serviceClient
      .from('agent_conversations')
      .update({
        is_deleted: true,
        deleted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', session.userId);

    if (error) {
      return NextResponse.json(
        { success: false, error: 'Falha ao arquivar conversa.' },
        { status: 500, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { success: true, id, softDeleted: true },
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    console.error('DELETE /api/agent/conversations error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro interno ao arquivar conversa.' },
      { status: 500, headers: corsHeaders }
    );
  }
}
