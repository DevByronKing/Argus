import { NextResponse } from 'next/server';
import { resolveServerUserSession } from '@/lib/serverSession';
import { getSupabaseServiceRole, isSupabaseConfigured } from '@/lib/supabase';
import { resolveAgentCorsHeaders } from '@/modules/agent-core';

export async function OPTIONS(req: Request) {
  const corsHeaders = resolveAgentCorsHeaders(req.headers.get('origin'));
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const corsHeaders = resolveAgentCorsHeaders(req.headers.get('origin'));

  try {
    const resolvedParams = await context.params;
    const conversationId =
      typeof resolvedParams?.id === 'string' ? resolvedParams.id.trim() : '';

    if (!conversationId) {
      return NextResponse.json(
        {
          success: false,
          code: 'ID_REQUIRED',
          error: 'Informe o identificador da conversa.',
        },
        { status: 400, headers: corsHeaders }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          success: true,
          conversationId,
          messages: [],
          mode: 'local_dev',
        },
        { status: 200, headers: corsHeaders }
      );
    }

    const session = await resolveServerUserSession(
      req,
      '/api/agent/conversations/[id]/messages'
    );
    if (!session.authenticated || !session.userId) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          error: 'Autenticação necessária para carregar mensagens da conversa.',
        },
        { status: 401, headers: corsHeaders }
      );
    }

    const serviceClient = getSupabaseServiceRole();
    if (!serviceClient) {
      return NextResponse.json(
        {
          success: true,
          conversationId,
          messages: [],
          mode: 'no_service_role',
        },
        { status: 200, headers: corsHeaders }
      );
    }

    // Garante isolamento: a conversa precisa pertencer ao usuário e estar ativa (Soft Delete)
    const { data: conv } = await serviceClient
      .from('agent_conversations')
      .select('id')
      .eq('id', conversationId)
      .eq('user_id', session.userId)
      .eq('is_deleted', false)
      .maybeSingle();

    if (!conv) {
      return NextResponse.json(
        {
          success: false,
          code: 'NOT_FOUND',
          error: 'Conversa não encontrada ou arquivada.',
        },
        { status: 404, headers: corsHeaders }
      );
    }

    const { data: messages, error } = await serviceClient
      .from('agent_messages')
      .select('id, conversation_id, role, content, tool_calls, model_used, created_at')
      .eq('conversation_id', conversationId)
      .eq('user_id', session.userId)
      .order('created_at', { ascending: true })
      .limit(100);

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: 'Falha ao carregar mensagens da conversa.',
        },
        { status: 500, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      {
        success: true,
        conversationId,
        messages: messages || [],
      },
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    console.error('GET /api/agent/conversations/[id]/messages error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno ao consultar mensagens da conversa.',
      },
      { status: 500, headers: corsHeaders }
    );
  }
}
