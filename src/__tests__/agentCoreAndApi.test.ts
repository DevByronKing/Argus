import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  AGENT_PLAN_ENTITLEMENTS,
  canUseAgentTool,
  checkAgentQuota,
  detectRequestedTool,
  executeAgentTool,
  resolveAgentCorsHeaders,
} from '@/modules/agent-core';
import { POST as agentChatPost, OPTIONS as agentChatOptions } from '@/app/api/agent/chat/route';
import {
  GET as agentConversationsGet,
  DELETE as agentConversationsDelete,
} from '@/app/api/agent/conversations/route';
import {
  GET as agentMessagesGet,
  OPTIONS as agentMessagesOptions,
} from '@/app/api/agent/conversations/[id]/messages/route';
import { INITIAL_METRICS } from '@/lib/examsCatalog';
import type { Flashcard, MistakeEntry } from '@/lib/types';

const FIXED_NOW = new Date(2027, 2, 10, 14, 0); // 2027-03-10 local

describe('agent-core — Matriz assimétrica de planos & quotas (AC-3)', () => {
  it('define limites crescentes de turnos e flashcards por plano', () => {
    expect(AGENT_PLAN_ENTITLEMENTS.aspirante.dailyTurnsLimit).toBe(8);
    expect(AGENT_PLAN_ENTITLEMENTS.aspirante.dailyFlashcardsLimit).toBe(3);
    expect(AGENT_PLAN_ENTITLEMENTS.lancamento.dailyTurnsLimit).toBe(40);
    expect(AGENT_PLAN_ENTITLEMENTS.pro.dailyTurnsLimit).toBe(120);
    expect(AGENT_PLAN_ENTITLEMENTS.elite.dailyTurnsLimit).toBe(300);
    expect(AGENT_PLAN_ENTITLEMENTS.elite.voiceEnabled).toBe(true);
    expect(AGENT_PLAN_ENTITLEMENTS.black.dailyTurnsLimit).toBe(-1);
    expect(AGENT_PLAN_ENTITLEMENTS.black.priorityModel).toBe(true);
  });

  it('bloqueia plano gratuito ao atingir 8 turnos e mantém black ilimitado', () => {
    const allowed7 = checkAgentQuota('aspirante', 7);
    expect(allowed7.allowed).toBe(true);
    expect(allowed7.remainingTurns).toBe(1);

    const blocked8 = checkAgentQuota('aspirante', 8);
    expect(blocked8.allowed).toBe(false);
    expect(blocked8.remainingTurns).toBe(0);
    expect(blocked8.upgradeReason).toBeTruthy();

    const blackUnlimited = checkAgentQuota('black', 9999);
    expect(blackUnlimited.allowed).toBe(true);
    expect(blackUnlimited.remainingTurns).toBe(-1);
  });

  it('restringe diagnose_error_cached no plano aspirante e libera nos planos pagos', () => {
    expect(canUseAgentTool('aspirante', 'diagnose_error_cached')).toBe(false);
    expect(canUseAgentTool('lancamento', 'diagnose_error_cached')).toBe(true);
    expect(canUseAgentTool('pro', 'diagnose_error_cached')).toBe(true);
  });
});

describe('agent-core — CORS allowlist estrita (AC-2)', () => {
  it('permite origens oficiais e Capacitor e nunca usa wildcard *', () => {
    const mainCors = resolveAgentCorsHeaders('https://argus.app.br');
    expect(mainCors['Access-Control-Allow-Origin']).toBe('https://argus.app.br');

    const tutorCors = resolveAgentCorsHeaders('https://tutor.argus.app.br');
    expect(tutorCors['Access-Control-Allow-Origin']).toBe('https://tutor.argus.app.br');

    const capCors = resolveAgentCorsHeaders('capacitor://localhost');
    expect(capCors['Access-Control-Allow-Origin']).toBe('capacitor://localhost');

    const expoCors = resolveAgentCorsHeaders('http://localhost:8081');
    expect(expoCors['Access-Control-Allow-Origin']).toBe('http://localhost:8081');

    const expoLegacyCors = resolveAgentCorsHeaders('http://localhost:19006');
    expect(expoLegacyCors['Access-Control-Allow-Origin']).toBe('http://localhost:19006');
  });

  it('rejeita origens não autorizadas omitindo Access-Control-Allow-Origin', () => {
    const evilCors = resolveAgentCorsHeaders('https://evil.example.com');
    expect(evilCors['Access-Control-Allow-Origin']).toBeUndefined();
    expect(evilCors.Vary).toBe('Origin');
  });
});

describe('agent-core — Detecção de intenção e execução das 5 tools (AC-7, AC-8)', () => {
  it('mapeia intenções PT-BR corretamente', () => {
    expect(detectRequestedTool('o que estudar hoje?')).toBe('get_today_briefing');
    expect(detectRequestedTool('transforma em flashcard: art. 5 XI')).toBe('save_flashcard_sm2');
    expect(detectRequestedTool('me testa em uma pegadinha da FGV')).toBe('start_trap_drill');
    expect(detectRequestedTool('por que eu errei essa questão?')).toBe('diagnose_error_cached');
    expect(detectRequestedTool('o que diz o art. 37 da CF/88?')).toBe('lookup_law_and_traps');
  });

  it('executa get_today_briefing usando buildHomeSnapshot', async () => {
    const res = await executeAgentTool(
      'get_today_briefing',
      {
        query: 'o que estudar hoje?',
        plan: 'pro',
        examContext: { title: 'PF Agente', banca: 'Cebraspe', daysRemaining: 30 },
        studentProfile: {
          name: 'Ana Lima',
          metrics: INITIAL_METRICS,
          flashcards: [],
          mistakes: [],
          onboardingCompleted: true,
        },
      },
      { now: FIXED_NOW }
    );
    expect(res.ok).toBe(true);
    expect(res.summary).toContain('Ana Lima');
    expect((res.data as { dueFlashcards: number }).dueFlashcards).toBe(0);
  });

  it('executa lookup_law_and_traps e start_trap_drill com fallback offline', async () => {
    const lawRes = await executeAgentTool('lookup_law_and_traps', {
      query: 'art. 5 CF/88',
      plan: 'aspirante',
      examContext: { banca: 'Cebraspe' },
    });
    expect(lawRes.ok).toBe(true);
    expect(lawRes.summary.length).toBeGreaterThan(20);

    const drillRes = await executeAgentTool('start_trap_drill', {
      query: 'pegadinha Cebraspe',
      plan: 'aspirante',
      examContext: { banca: 'Cebraspe' },
    });
    expect(drillRes.ok).toBe(true);
    expect((drillRes.data as { question?: { statement?: string } }).question?.statement).toBeTruthy();
  });

  it('save_flashcard_sm2 inicializa defaults SM-2 válidos e chama persistFlashcard', async () => {
    const persistFlashcard = vi.fn().mockResolvedValue(true);
    const res = await executeAgentTool(
      'save_flashcard_sm2',
      {
        query: 'cria flashcard: exceção de flagrante delito',
        plan: 'pro',
        userId: 'user-123',
        examContext: { banca: 'Cebraspe' },
      },
      { persistFlashcard, now: FIXED_NOW }
    );

    expect(res.ok).toBe(true);
    expect(res.persisted).toBe(true);
    expect(persistFlashcard).toHaveBeenCalledTimes(1);

    const card = (res.data as { flashcard: Flashcard }).flashcard;
    expect(card.intervalDays).toBe(1);
    expect(card.repetitions).toBe(0);
    expect(card.easeFactor).toBe(2.5);
    expect(card.nextReviewDate).toBe('2027-03-11');
  });

  it('diagnose_error_cached bloqueia aspirante e usa cache L2 ou último erro nos planos pagos', async () => {
    const blocked = await executeAgentTool('diagnose_error_cached', {
      query: 'por que errei?',
      plan: 'aspirante',
    });
    expect(blocked.ok).toBe(false);

    const lookupCachedDiagnosis = vi.fn().mockResolvedValue({
      feedback: 'Pegadinha clássica de inversão de prazo.',
    });
    const cached = await executeAgentTool(
      'diagnose_error_cached',
      {
        query: 'por que errei?',
        plan: 'pro',
        toolPayload: { questionId: 'q-99' },
      },
      { lookupCachedDiagnosis }
    );
    expect(cached.ok).toBe(true);
    expect((cached.data as { cached: boolean }).cached).toBe(true);
    expect(cached.summary).toContain('Cache (L2)');

    const mistakeFallback = await executeAgentTool('diagnose_error_cached', {
      query: 'por que errei?',
      plan: 'pro',
      studentProfile: {
        mistakes: [
          {
            id: 'm1',
            isOvercome: false,
            errorType: 'pegadinha_banca',
            feedback: 'Trocou decadência por prescrição.',
            actionableAdvice: 'Revise art. 54 da Lei 9.784/99.',
          } as MistakeEntry,
        ],
      },
    });
    expect(mistakeFallback.ok).toBe(true);
    expect(mistakeFallback.summary).toContain('Trocou decadência por prescrição');
  });
});

describe('API /api/agent/chat & /api/agent/conversations (AC-1, AC-2, AC-5)', () => {
  it('responde OPTIONS com CORS estrito para tutor.argus.app.br e omite para origem inválida', async () => {
    const okOpt = await agentChatOptions(
      new Request('http://localhost/api/agent/chat', {
        method: 'OPTIONS',
        headers: { origin: 'https://tutor.argus.app.br' },
      })
    );
    expect(okOpt.status).toBe(204);
    expect(okOpt.headers.get('access-control-allow-origin')).toBe('https://tutor.argus.app.br');

    const badOpt = await agentChatOptions(
      new Request('http://localhost/api/agent/chat', {
        method: 'OPTIONS',
        headers: { origin: 'https://evil.example.com' },
      })
    );
    expect(badOpt.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('retorna 400 quando query está vazia', async () => {
    const res = await agentChatPost(
      new Request('http://localhost/api/agent/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.10' },
        body: JSON.stringify({ query: '   ' }),
      })
    );
    expect(res.status).toBe(400);
  });

  it('ignora body.userPlan="black" de requisição não autenticada (anti-escalação)', async () => {
    const res = await agentChatPost(
      new Request('http://localhost/api/agent/chat', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://tutor.argus.app.br',
          'x-forwarded-for': '203.0.113.11',
        },
        body: JSON.stringify({
          query: 'o que estudar hoje?',
          userPlan: 'black',
          userId: 'forged-admin',
          appOrigin: 'argus_agent',
        }),
      })
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('access-control-allow-origin')).toBe('https://tutor.argus.app.br');
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.plan).toBe('aspirante');
    expect(data.appOrigin).toBe('argus_agent');
    expect(data.toolResult?.tool).toBe('get_today_briefing');
  });

  it('GET e DELETE /api/agent/conversations funcionam em modo offline e usam Soft Delete', async () => {
    const getRes = await agentConversationsGet(
      new Request('http://localhost/api/agent/conversations', {
        method: 'GET',
        headers: { origin: 'https://tutor.argus.app.br' },
      })
    );
    expect(getRes.status).toBe(200);
    const getData = await getRes.json();
    expect(getData.success).toBe(true);
    expect(Array.isArray(getData.conversations)).toBe(true);

    const badDel = await agentConversationsDelete(
      new Request('http://localhost/api/agent/conversations', { method: 'DELETE' })
    );
    expect(badDel.status).toBe(400);

    const okDel = await agentConversationsDelete(
      new Request('http://localhost/api/agent/conversations?id=conv-123', { method: 'DELETE' })
    );
    expect(okDel.status).toBe(200);
    const delData = await okDel.json();
    expect(delData.softDeleted).toBe(true);
  });

  it('aceita appOrigin mobile (argus_mobile e argus_agent_mobile) e CORS ionic://localhost', async () => {
    for (const origin of ['argus_mobile', 'argus_agent_mobile'] as const) {
      const res = await agentChatPost(
        new Request('http://localhost/api/agent/chat', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            origin: 'ionic://localhost',
            'x-forwarded-for': origin === 'argus_mobile' ? '203.0.113.21' : '203.0.113.22',
          },
          body: JSON.stringify({
            query: 'o que estudar hoje?',
            appOrigin: origin,
          }),
        })
      );
      expect(res.status).toBe(200);
      expect(res.headers.get('access-control-allow-origin')).toBe('ionic://localhost');
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.appOrigin).toBe(origin);
    }
  });

  it('GET/OPTIONS /api/agent/conversations/[id]/messages valida id e aplica CORS multi-plataforma', async () => {
    const optRes = await agentMessagesOptions(
      new Request('http://localhost/api/agent/conversations/conv-1/messages', {
        method: 'OPTIONS',
        headers: { origin: 'capacitor://localhost' },
      })
    );
    expect(optRes.status).toBe(204);
    expect(optRes.headers.get('access-control-allow-origin')).toBe('capacitor://localhost');

    const badRes = await agentMessagesGet(
      new Request('http://localhost/api/agent/conversations/messages', {
        method: 'GET',
        headers: { origin: 'https://tutor.argus.app.br' },
      }),
      { params: Promise.resolve({ id: '   ' }) }
    );
    expect(badRes.status).toBe(400);

    const okRes = await agentMessagesGet(
      new Request('http://localhost/api/agent/conversations/conv-1/messages', {
        method: 'GET',
        headers: { origin: 'https://tutor.argus.app.br' },
      }),
      { params: Promise.resolve({ id: 'conv-1' }) }
    );
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get('access-control-allow-origin')).toBe('https://tutor.argus.app.br');
    const okData = await okRes.json();
    expect(okData.success).toBe(true);
    expect(okData.conversationId).toBe('conv-1');
    expect(Array.isArray(okData.messages)).toBe(true);
  });
});

describe('Migration SQL & Portabilidade (AC-4, AC-6)', () => {
  it('migration define ambas as tabelas com RLS, índices, 4 app_origin e sem DROP TABLE / TRUNCATE / DELETE policy', () => {
    const sqlPath = path.join(
      process.cwd(),
      'supabase/migrations/20261231_agent_conversations.sql'
    );
    const sql = fs.readFileSync(sqlPath, 'utf8');

    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.agent_conversations');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.agent_messages');
    expect(sql).toContain('ALTER TABLE public.agent_conversations ENABLE ROW LEVEL SECURITY');
    expect(sql).toContain('ALTER TABLE public.agent_messages ENABLE ROW LEVEL SECURITY');
    expect(sql).toContain("'argus_mobile'");
    expect(sql).toContain("'argus_agent_mobile'");
    expect(sql).toContain('idx_agent_conversations_user_active');
    expect(sql).toContain('idx_agent_messages_conv_created');
    expect(sql).not.toMatch(/\bDROP\s+TABLE\b/i);
    expect(sql).not.toMatch(/\bTRUNCATE\b/i);
    expect(sql).not.toMatch(/FOR\s+DELETE\s+TO\s+authenticated/i);
  });

  it('src/modules/agent-core não importa next/server nem next/headers nem usa window/document', () => {
    const dir = path.join(process.cwd(), 'src/modules/agent-core');
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.ts'));
    expect(files.length).toBeGreaterThanOrEqual(6);
    for (const file of files) {
      const content = fs.readFileSync(path.join(dir, file), 'utf8');
      const codeOnly = content
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '');
      expect(codeOnly).not.toMatch(/from\s+['"]next\/(server|headers)['"]/);
      expect(codeOnly).not.toMatch(/\b(window|document)\b/);
    }
  });
});
