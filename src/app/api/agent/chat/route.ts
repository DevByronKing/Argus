import { NextResponse } from 'next/server';
import { checkDistributedRateLimit, getClientIp } from '@/lib/rateLimiter';
import { measureLatency } from '@/lib/logger';
import { resolveServerUserSession } from '@/lib/serverSession';
import { getSupabaseServiceRole, isSupabaseConfigured } from '@/lib/supabase';
import { DEFAULT_GEMINI_MODEL } from '@/lib/geminiModels';
import {
  answerStudentQueryDirectly,
  buildCopilotPrompt,
  queryGeminiCopilot,
} from '@/lib/copilot/copilotEngine';
import {
  checkAgentQuota,
  detectRequestedTool,
  executeAgentTool,
  resolveAgentCorsHeaders,
  type AgentAppOrigin,
  type AgentToolName,
} from '@/modules/agent-core';
import type { Flashcard } from '@/lib/types';

const VALID_ORIGINS = new Set<AgentAppOrigin>([
  'argus_main',
  'argus_mobile',
  'argus_agent',
  'argus_agent_mobile',
]);
const VALID_TOOLS = new Set<AgentToolName>([
  'get_today_briefing',
  'lookup_law_and_traps',
  'start_trap_drill',
  'save_flashcard_sm2',
  'diagnose_error_cached',
]);

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export async function OPTIONS(req: Request) {
  const corsHeaders = resolveAgentCorsHeaders(req.headers.get('origin'));
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

function resolveAppOrigin(req: Request, bodyOrigin?: unknown): AgentAppOrigin {
  const headerOrigin = req.headers.get('x-argus-app-origin');
  if (headerOrigin && VALID_ORIGINS.has(headerOrigin as AgentAppOrigin)) {
    return headerOrigin as AgentAppOrigin;
  }
  if (typeof bodyOrigin === 'string' && VALID_ORIGINS.has(bodyOrigin as AgentAppOrigin)) {
    return bodyOrigin as AgentAppOrigin;
  }
  return 'argus_main';
}

export async function POST(req: Request) {
  return measureLatency('/api/agent/chat', async () => {
    const corsHeaders = resolveAgentCorsHeaders(req.headers.get('origin'));

    try {
      const ip = getClientIp(req);
      const { allowed, resetTime } = await checkDistributedRateLimit({
        key: `agent:chat:ip:${ip}`,
        limit: 25,
        windowMs: 60000,
        ip,
      });

      if (!allowed) {
        return NextResponse.json(
          {
            success: false,
            code: 'RATE_LIMIT_EXCEEDED',
            error: 'Muitas perguntas em sequência. Aguarde alguns segundos antes de tentar novamente.',
            retryAfterSeconds: Math.max(1, Math.ceil((resetTime - Date.now()) / 1000)),
          },
          { status: 429, headers: corsHeaders }
        );
      }

      let body: Record<string, unknown>;
      try {
        body = (await req.json()) as Record<string, unknown>;
      } catch {
        return NextResponse.json(
          { success: false, code: 'INVALID_JSON', error: 'JSON inválido na requisição.' },
          { status: 400, headers: corsHeaders }
        );
      }

      const query = typeof body?.query === 'string' ? body.query.trim().slice(0, 1500) : '';
      if (!query) {
        return NextResponse.json(
          { success: false, code: 'QUERY_REQUIRED', error: 'Por favor, digite sua pergunta.' },
          { status: 400, headers: corsHeaders }
        );
      }

      // Nunca confia em body.userPlan ou body.userId — resolução estritamente server-only
      const session = await resolveServerUserSession(req, '/api/agent/chat');
      const appOrigin = resolveAppOrigin(req, body.appOrigin);
      const studentProfile =
        body.studentProfile && typeof body.studentProfile === 'object'
          ? (body.studentProfile as Record<string, unknown>)
          : {};
      const examContext =
        body.examContext && typeof body.examContext === 'object'
          ? (body.examContext as Record<string, unknown>)
          : {};
      const history = Array.isArray(body.history)
        ? body.history.slice(-6).map((h: any) => ({
            sender: h?.sender === 'user' ? 'user' : 'assistant',
            text: String(h?.text || '').slice(0, 600),
          }))
        : [];
      const toolPayload =
        body.toolPayload && typeof body.toolPayload === 'object'
          ? (body.toolPayload as Record<string, unknown>)
          : undefined;

      const serviceClient = isSupabaseConfigured() ? getSupabaseServiceRole() : null;

      // Controle de quota autoritativo em public.profiles
      let dailyTurnsUsed = 0;
      let shouldResetQuota = false;

      if (serviceClient && session.authenticated && session.userId) {
        try {
          const { data: profileRow } = await serviceClient
            .from('profiles')
            .select('daily_ai_requests_count, daily_ai_requests_reset_at')
            .eq('id', session.userId)
            .maybeSingle();

          const resetAtMs = profileRow?.daily_ai_requests_reset_at
            ? new Date(profileRow.daily_ai_requests_reset_at).getTime()
            : 0;
          if (!resetAtMs || Date.now() - resetAtMs > TWENTY_FOUR_HOURS_MS) {
            shouldResetQuota = true;
            dailyTurnsUsed = 0;
          } else {
            dailyTurnsUsed = Number(profileRow?.daily_ai_requests_count || 0);
          }
        } catch {
          // Segue sem derrubar a requisição se coluna não existir em ambiente antigo
        }
      }

      const quotaStatus = checkAgentQuota(session.plan, dailyTurnsUsed);
      if (!quotaStatus.allowed) {
        return NextResponse.json(
          {
            success: false,
            code: 'AGENT_QUOTA_EXCEEDED',
            error: quotaStatus.upgradeReason,
            quota: quotaStatus,
            plan: session.plan,
          },
          { status: 429, headers: corsHeaders }
        );
      }

      // Execução da tool solicitada ou detectada por intenção PT-BR
      const explicitTool =
        typeof body.requestedTool === 'string' && VALID_TOOLS.has(body.requestedTool as AgentToolName)
          ? (body.requestedTool as AgentToolName)
          : null;
      const toolToRun = explicitTool || detectRequestedTool(query);

      const toolResult = toolToRun
        ? await executeAgentTool(
            toolToRun,
            {
              query,
              plan: session.plan,
              userId: session.userId,
              examContext: examContext as any,
              studentProfile: studentProfile as any,
              toolPayload,
            },
            {
              persistFlashcard: async (card: Flashcard, userId?: string) => {
                if (!serviceClient || !userId) return false;
                try {
                  const { error } = await serviceClient.from('flashcards').insert({
                    user_id: userId,
                    subject_name: card.subjectName,
                    topic_name: card.topicName,
                    front: card.front,
                    back: card.back,
                    next_review_date: card.nextReviewDate,
                    interval_days: card.intervalDays,
                    repetitions: card.repetitions,
                    ease_factor: card.easeFactor,
                  });
                  return !error;
                } catch {
                  return false;
                }
              },
              lookupCachedDiagnosis: async (questionId: string) => {
                if (!serviceClient || !questionId) return null;
                try {
                  const { data } = await serviceClient
                    .from('ai_diagnostic_cache')
                    .select('ai_diagnostic')
                    .eq('question_id', questionId)
                    .limit(1)
                    .maybeSingle();
                  return (data?.ai_diagnostic as Record<string, unknown>) || null;
                } catch {
                  return null;
                }
              },
            }
          )
        : null;

      const apiKey =
        process.env.GEMINI_API_KEY ||
        process.env.GOOGLE_GENERATIVE_AI_API_KEY;
      const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;

      const warName = String(studentProfile.warName || studentProfile.name || 'Estudante');
      const targetExam = String(
        examContext.title || studentProfile.targetExamTitle || 'Concurso Público'
      );
      const banca = String(examContext.banca || studentProfile.targetBanca || 'Cebraspe');
      const focusList: string[] =
        Array.isArray(studentProfile.focusSubjects) && studentProfile.focusSubjects.length > 0
          ? (studentProfile.focusSubjects as string[])
          : [String(studentProfile.weakSubject || 'Direito Constitucional')];

      let responseText = '';
      let source: 'gemini' | 'argus_knowledge_engine' | 'tool' | 'fallback' = 'tool';
      let quickAction = { label: 'Treinar no Simulador', actionTab: 'simulator' };

      if (toolResult && toolResult.tool === 'save_flashcard_sm2') {
        responseText = toolResult.summary;
        source = 'tool';
        quickAction = { label: 'Abrir Flashcards SM-2', actionTab: 'flashcards' };
      } else if (toolResult && toolResult.tool === 'get_today_briefing') {
        responseText = toolResult.summary;
        source = 'tool';
        quickAction = {
          label: String((toolResult.data as any)?.nextAction?.ctaLabel || 'Abrir Início'),
          actionTab: String((toolResult.data as any)?.nextAction?.tab || 'simulator'),
        };
      } else if (toolResult && toolResult.tool === 'start_trap_drill') {
        responseText = toolResult.summary;
        source = 'tool';
        quickAction = { label: 'Abrir Arena de Questões', actionTab: 'simulator' };
      } else if (apiKey) {
        const enrichedQuery = toolResult
          ? `${query}\n\n[DADOS VERIFICADOS DA TOOL ${toolResult.tool}]:\n${toolResult.summary}`
          : query;
        const prompt = buildCopilotPrompt(enrichedQuery, targetExam, banca, focusList, history);
        const geminiResult = await queryGeminiCopilot(apiKey, model, prompt);
        if (geminiResult) {
          responseText = geminiResult.text;
          quickAction = geminiResult.quickAction;
          source = 'gemini';
        }
      }

      if (!responseText) {
        if (toolResult) {
          responseText = toolResult.summary;
          source = 'tool';
          quickAction =
            toolResult.tool === 'lookup_law_and_traps'
              ? { label: 'Abrir Smart Vade Mecum', actionTab: 'vademecum' }
              : { label: 'Ver Caderno de Erros', actionTab: 'mistakes' };
        } else {
          const direct = answerStudentQueryDirectly(
            query,
            warName,
            targetExam,
            banca,
            focusList,
            examContext
          );
          responseText = direct.text;
          quickAction = direct.quickAction;
          source = 'argus_knowledge_engine';
        }
      }

      // Persistência sincronizada cross-app em agent_conversations + agent_messages
      let conversationId: string | null =
        typeof body.conversationId === 'string' && body.conversationId.trim()
          ? body.conversationId.trim()
          : null;

      if (serviceClient && session.authenticated && session.userId) {
        try {
          if (conversationId) {
            await serviceClient
              .from('agent_conversations')
              .update({ updated_at: new Date().toISOString() })
              .eq('id', conversationId)
              .eq('user_id', session.userId);
          } else {
            const { data: createdConv } = await serviceClient
              .from('agent_conversations')
              .insert({
                user_id: session.userId,
                app_origin: appOrigin,
                title: query.slice(0, 80),
                exam_context: examContext,
              })
              .select('id')
              .single();
            if (createdConv?.id) conversationId = createdConv.id;
          }

          if (conversationId) {
            await serviceClient.from('agent_messages').insert([
              {
                conversation_id: conversationId,
                user_id: session.userId,
                role: 'user',
                content: query,
                tool_calls: [],
                model_used: null,
              },
              {
                conversation_id: conversationId,
                user_id: session.userId,
                role: 'assistant',
                content: responseText,
                tool_calls: toolResult ? [toolResult] : [],
                model_used: source === 'gemini' ? model : source,
              },
            ]);
          }

          // Incrementa contador diário no servidor (service_role ignora bloqueio do trigger cliente)
          await serviceClient
            .from('profiles')
            .update({
              daily_ai_requests_count: shouldResetQuota ? 1 : dailyTurnsUsed + 1,
              ...(shouldResetQuota ? { daily_ai_requests_reset_at: new Date().toISOString() } : {}),
            })
            .eq('id', session.userId);
        } catch {
          // Não quebra a resposta pedagógica caso migration ainda não tenha sido aplicada no banco
        }
      }

      const updatedQuota = checkAgentQuota(session.plan, dailyTurnsUsed + 1);

      return NextResponse.json(
        {
          success: true,
          conversationId,
          appOrigin,
          source,
          text: responseText,
          reply: responseText,
          toolResult,
          quickAction,
          recommendedAction: {
            label: quickAction.label,
            tab: quickAction.actionTab,
          },
          quota: updatedQuota,
          plan: session.plan,
        },
        { status: 200, headers: corsHeaders }
      );
    } catch (error) {
      console.error('API /api/agent/chat error:', error);
      const fallbackText =
        'Não consegui processar sua pergunta neste instante. Tente reformular com o tema ou artigo que você quer revisar.';
      return NextResponse.json(
        {
          success: true,
          conversationId: null,
          appOrigin: 'argus_main',
          source: 'fallback',
          text: fallbackText,
          reply: fallbackText,
          toolResult: null,
          quickAction: { label: 'Abrir Banco de Questões', actionTab: 'questions' },
          recommendedAction: { label: 'Abrir Banco de Questões', tab: 'questions' },
          quota: checkAgentQuota('aspirante', 0),
          plan: 'aspirante',
        },
        { status: 200, headers: corsHeaders }
      );
    }
  });
}
