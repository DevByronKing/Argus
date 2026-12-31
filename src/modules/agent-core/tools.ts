import type { Flashcard, Question, SubscriptionPlan, VadeMecumArticle } from '@/lib/types';
import { INITIAL_METRICS, INITIAL_VADE_MECUM, MOCK_QUESTIONS } from '@/lib/mockData';
import { EXPANDED_VADE_MECUM_ARTICLES } from '@/lib/vadeMecumOabAndCodes';
import { ALL_OFFICIAL_QUESTIONS } from '@/lib/questions';
import { buildHomeSnapshot, toLocalISODate } from '@/lib/homeDashboard';
import { normalizeText, extractKeywords } from '@/lib/copilot/copilotEngine';
import { canUseAgentTool } from './entitlements';
import type {
  AgentExamContext,
  AgentStudentContext,
  AgentToolExecutionResult,
  AgentToolName,
} from './types';

const COMBINED_VADE_MECUM: VadeMecumArticle[] = [
  ...EXPANDED_VADE_MECUM_ARTICLES,
  ...INITIAL_VADE_MECUM,
];

const COMBINED_QUESTIONS: Question[] = Array.from(
  new Map([...MOCK_QUESTIONS, ...ALL_OFFICIAL_QUESTIONS].map((q) => [q.id, q])).values()
);

export interface AgentToolParams {
  query: string;
  plan: SubscriptionPlan;
  userId?: string;
  examContext?: AgentExamContext;
  studentProfile?: AgentStudentContext;
  toolPayload?: Record<string, unknown>;
}

export interface AgentToolDeps {
  /** Hook opcional para persistir flashcard SM-2 no Supabase (via service_role no backend). */
  persistFlashcard?: (card: Flashcard, userId?: string) => Promise<boolean>;
  /** Hook opcional para consultar cache L2 ou diagnóstico estruturado. */
  lookupCachedDiagnosis?: (questionId: string) => Promise<Record<string, unknown> | null>;
  now?: Date;
}

/**
 * Classificação determinística de intenção PT-BR para as 5 tools oficiais do agente.
 */
export function detectRequestedTool(query: string): AgentToolName | null {
  const norm = normalizeText(query);
  if (!norm) return null;

  if (
    /transforma\w*\s+em\s+flashcard|cri\w*\s+flashcard|salv\w*\s+(?:um\s+)?(?:flash)?card|vira\w*\s+flashcard/.test(
      norm
    )
  ) {
    return 'save_flashcard_sm2';
  }

  if (
    /o que estudar hoje|briefing|plano de hoje|minha missao|revis\w*\s+pendente|o que esta pendente|resumo do dia/.test(
      norm
    )
  ) {
    return 'get_today_briefing';
  }

  if (
    /me test[ae]|pegadinha|desafio|questao rapida|manda\s+(?:uma\s+)?questao|simular?\s+questao|treinar\s+agora/.test(
      norm
    )
  ) {
    return 'start_trap_drill';
  }

  if (
    /por que\s+(?:eu\s+)?errei|diagnostic\w*\s+erro|analisa\w*\s+(?:meu\s+)?erro|causa do erro/.test(
      norm
    )
  ) {
    return 'diagnose_error_cached';
  }

  if (/\bart\.?\s*\d+|\bartigo\b|\blei\s+\d|\bsumula\b|\bcf\/?88\b|\bctn\b|\bcp\b|\bclt\b/.test(norm)) {
    return 'lookup_law_and_traps';
  }

  return null;
}

function getTomorrowLocalISODate(now: Date): string {
  const tomorrow = new Date(now.getTime());
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toLocalISODate(tomorrow);
}

export async function executeAgentTool(
  toolName: AgentToolName,
  params: AgentToolParams,
  deps: AgentToolDeps = {}
): Promise<AgentToolExecutionResult> {
  if (!canUseAgentTool(params.plan, toolName)) {
    return {
      tool: toolName,
      ok: false,
      summary: `A ação "${toolName}" não está disponível no plano ${params.plan}. Faça upgrade para liberar o diagnóstico cognitivo em cache.`,
      data: { blockedByPlan: params.plan },
      persisted: false,
    };
  }

  const now = deps.now || new Date();
  const profile = params.studentProfile || {};
  const exam = params.examContext || {};
  const banca = exam.banca || profile.targetBanca || 'Cebraspe';

  switch (toolName) {
    case 'get_today_briefing': {
      const snap = buildHomeSnapshot(
        {
          profile: { name: profile.name, warName: profile.warName },
          authName: profile.name,
          metrics: profile.metrics || INITIAL_METRICS,
          flashcards: profile.flashcards || [],
          mistakes: profile.mistakes || [],
          onboardingCompleted: Boolean(profile.onboardingCompleted ?? true),
          exam: exam.title
            ? { title: exam.title, banca, daysRemaining: exam.daysRemaining || 0 }
            : null,
          plan: params.plan,
        },
        now
      );

      return {
        tool: toolName,
        ok: true,
        summary: `**Briefing de Hoje (${snap.displayName})**\n• Próxima ação (~${snap.nextAction.estimatedMinutes} min): **${snap.nextAction.title}**\n• Flashcards vencidos: **${snap.dueFlashcards}** | Erros pendentes: **${snap.pendingMistakes}**\n• Checklist de ativação: **${snap.activationDone}/${snap.activation.length}** (${snap.activationPercent}%)`,
        data: {
          displayName: snap.displayName,
          dueFlashcards: snap.dueFlashcards,
          pendingMistakes: snap.pendingMistakes,
          nextAction: snap.nextAction,
          activationPercent: snap.activationPercent,
        },
        persisted: false,
      };
    }

    case 'lookup_law_and_traps': {
      const keywords = extractKeywords(params.query);
      const normQuery = normalizeText(params.query);

      const matchedArticles = COMBINED_VADE_MECUM.filter((art) => {
        const hay = normalizeText(
          `${art.diploma} ${art.numberStr} ${art.title} ${art.text} ${art.bancaTrapNote || ''}`
        );
        return (
          (normQuery && hay.includes(normQuery)) ||
          keywords.some((kw) => hay.includes(kw))
        );
      }).slice(0, 2);

      const matchedQuestions = COMBINED_QUESTIONS.filter((q) => {
        const hay = normalizeText(`${q.subjectName} ${q.topicName} ${q.statement} ${q.codeCitation || ''}`);
        return keywords.some((kw) => hay.includes(kw));
      }).slice(0, 2);

      if (matchedArticles.length === 0 && matchedQuestions.length === 0) {
        return {
          tool: toolName,
          ok: true,
          summary: `Não encontrei correspondência exata no Vade Mecum offline para "${params.query}", mas posso explicar o conceito jurídico geral e apontar pegadinhas típicas da banca **${banca}**.`,
          data: { articles: [], questions: [], banca },
          persisted: false,
        };
      }

      const artLines = matchedArticles.map(
        (a) => `• **${a.diploma} — ${a.numberStr} (${a.title}):** ${a.text.slice(0, 220)}${a.text.length > 220 ? '...' : ''}`
      );
      const trapLines = matchedArticles
        .filter((a) => a.bancaTrapNote)
        .map((a) => `• **Pegadinha (${a.numberStr}):** ${a.bancaTrapNote}`);

      return {
        tool: toolName,
        ok: true,
        summary: [
          `**Base Legal & Pegadinhas (${banca})**`,
          ...artLines,
          ...(trapLines.length > 0 ? ['\n**Alertas da Banca:**', ...trapLines] : []),
        ].join('\n'),
        data: {
          articles: matchedArticles.map((a) => ({
            id: a.id,
            diploma: a.diploma,
            numberStr: a.numberStr,
            title: a.title,
            bancaTrapNote: a.bancaTrapNote,
          })),
          relatedQuestionIds: matchedQuestions.map((q) => q.id),
          banca,
        },
        persisted: false,
      };
    }

    case 'start_trap_drill': {
      const normBanca = normalizeText(banca);
      const keywords = extractKeywords(params.query).filter(
        (k) => !['teste', 'testa', 'pegadinha', 'desafio', 'questao', 'rapida', 'manda'].includes(k)
      );

      const candidates = COMBINED_QUESTIONS.filter((q) => {
        const matchesBanca = normalizeText(q.banca).includes(normBanca) || normBanca.includes(normalizeText(q.banca));
        if (!matchesBanca) return false;
        if (keywords.length === 0) return true;
        const hay = normalizeText(`${q.subjectName} ${q.topicName} ${q.statement}`);
        return keywords.some((kw) => hay.includes(kw));
      });

      const picked = candidates[0] || COMBINED_QUESTIONS[0];

      return {
        tool: toolName,
        ok: true,
        summary: `**Desafio Rápido (${picked.banca} · ${picked.subjectName})**\n\n${picked.statement}`,
        data: {
          question: {
            id: picked.id,
            banca: picked.banca,
            subjectName: picked.subjectName,
            topicName: picked.topicName,
            statement: picked.statement,
            options: picked.options,
            codeCitation: picked.codeCitation,
          },
        },
        persisted: false,
      };
    }

    case 'save_flashcard_sm2': {
      const payload = params.toolPayload || {};
      const subjectName =
        typeof payload.subjectName === 'string' && payload.subjectName.trim()
          ? payload.subjectName.trim()
          : profile.weakSubject || 'Direito Constitucional';
      const topicName =
        typeof payload.topicName === 'string' && payload.topicName.trim()
          ? payload.topicName.trim()
          : `Revisão ${banca}`;
      const front =
        typeof payload.front === 'string' && payload.front.trim()
          ? payload.front.trim()
          : params.query.replace(/^(transforma\w*|cri\w*|salv\w*|vira\w*)\s+(isso\s+|essa\s+explicacao\s+)?(em\s+)?(um\s+)?(flash)?card[:\s-]*/i, '').trim() ||
            `Revisar conceito (${banca})`;
      const back =
        typeof payload.back === 'string' && payload.back.trim()
          ? payload.back.trim()
          : `Resumo calibrado para ${banca}: valide a exceção legal e o distrator típico antes de marcar.`;

      const flashcard: Flashcard = {
        id: `fc_agent_${now.getTime()}`,
        subjectName,
        topicName,
        front: front.slice(0, 500),
        back: back.slice(0, 1000),
        nextReviewDate: getTomorrowLocalISODate(now),
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5,
      };

      const persisted = deps.persistFlashcard
        ? await deps.persistFlashcard(flashcard, params.userId)
        : false;

      return {
        tool: toolName,
        ok: true,
        summary: `**Flashcard SM-2 criado**\n• Matéria: **${flashcard.subjectName}**\n• Frente: ${flashcard.front}\n• Próxima revisão agendada: **${flashcard.nextReviewDate}**`,
        data: { flashcard },
        persisted,
      };
    }

    case 'diagnose_error_cached': {
      const payload = params.toolPayload || {};
      const questionId = typeof payload.questionId === 'string' ? payload.questionId : '';
      const cached =
        questionId && deps.lookupCachedDiagnosis
          ? await deps.lookupCachedDiagnosis(questionId)
          : null;

      if (cached) {
        return {
          tool: toolName,
          ok: true,
          summary: `**Diagnóstico em Cache (L2)**\n${String(cached.feedback || 'Erro analisado com sucesso.')}`,
          data: { cached: true, questionId, diagnostic: cached },
          persisted: false,
        };
      }

      const lastMistake = profile.mistakes?.find((m) => !m.isOvercome) || profile.mistakes?.[0];
      if (lastMistake) {
        return {
          tool: toolName,
          ok: true,
          summary: `**Diagnóstico do Último Erro (${lastMistake.errorType})**\n• ${lastMistake.feedback}\n• **Ação recomendada:** ${lastMistake.actionableAdvice}`,
          data: {
            cached: false,
            mistakeId: lastMistake.id,
            errorType: lastMistake.errorType,
            actionableAdvice: lastMistake.actionableAdvice,
          },
          persisted: false,
        };
      }

      return {
        tool: toolName,
        ok: true,
        summary: `Você ainda não possui erros pendentes registrados. Resolva uma bateria rápida na banca **${banca}** para ativar o diagnóstico cognitivo em cache.`,
        data: { cached: false, hasMistakes: false, banca },
        persisted: false,
      };
    }
  }
}
