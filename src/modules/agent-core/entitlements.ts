import type { SubscriptionPlan } from '@/lib/types';
import type { AgentEntitlements, AgentQuotaStatus, AgentToolName } from './types';

const ALL_TOOLS: AgentToolName[] = [
  'get_today_briefing',
  'lookup_law_and_traps',
  'start_trap_drill',
  'save_flashcard_sm2',
  'diagnose_error_cached',
];

/**
 * Matriz assimétrica de direitos & quotas cross-app (spec: specs/PRD-agent-spinoff.md §2).
 * Assinantes do Argus ganham o App do Agente com limites proporcionais ao tier.
 */
export const AGENT_PLAN_ENTITLEMENTS: Record<SubscriptionPlan, AgentEntitlements> = {
  aspirante: {
    plan: 'aspirante',
    dailyTurnsLimit: 8,
    dailyFlashcardsLimit: 3,
    allowedTools: [
      'get_today_briefing',
      'lookup_law_and_traps',
      'start_trap_drill',
      'save_flashcard_sm2',
    ],
    voiceEnabled: false,
    photoEnabled: false,
    priorityModel: false,
  },
  lancamento: {
    plan: 'lancamento',
    dailyTurnsLimit: 40,
    dailyFlashcardsLimit: 15,
    allowedTools: ALL_TOOLS,
    voiceEnabled: false,
    photoEnabled: false,
    priorityModel: false,
  },
  pro: {
    plan: 'pro',
    dailyTurnsLimit: 120,
    dailyFlashcardsLimit: 50,
    allowedTools: ALL_TOOLS,
    voiceEnabled: false,
    photoEnabled: false,
    priorityModel: false,
  },
  elite: {
    plan: 'elite',
    dailyTurnsLimit: 300,
    dailyFlashcardsLimit: -1,
    allowedTools: ALL_TOOLS,
    voiceEnabled: true,
    photoEnabled: true,
    priorityModel: false,
  },
  black: {
    plan: 'black',
    dailyTurnsLimit: -1,
    dailyFlashcardsLimit: -1,
    allowedTools: ALL_TOOLS,
    voiceEnabled: true,
    photoEnabled: true,
    priorityModel: true,
  },
};

export function getAgentEntitlements(plan?: string | null): AgentEntitlements {
  if (plan && plan in AGENT_PLAN_ENTITLEMENTS) {
    return AGENT_PLAN_ENTITLEMENTS[plan as SubscriptionPlan];
  }
  return AGENT_PLAN_ENTITLEMENTS.aspirante;
}

export function canUseAgentTool(plan: SubscriptionPlan, toolName: AgentToolName): boolean {
  return getAgentEntitlements(plan).allowedTools.includes(toolName);
}

export function checkAgentQuota(plan: SubscriptionPlan, dailyTurnsUsed: number): AgentQuotaStatus {
  const entitlements = getAgentEntitlements(plan);
  const usedTurns = Math.max(0, Math.floor(dailyTurnsUsed || 0));
  const limitTurns = entitlements.dailyTurnsLimit;

  if (limitTurns === -1) {
    return {
      allowed: true,
      plan: entitlements.plan,
      usedTurns,
      limitTurns: -1,
      remainingTurns: -1,
      entitlements,
    };
  }

  const remainingTurns = Math.max(0, limitTurns - usedTurns);
  const allowed = usedTurns < limitTurns;

  return {
    allowed,
    plan: entitlements.plan,
    usedTurns,
    limitTurns,
    remainingTurns,
    entitlements,
    upgradeReason: allowed
      ? undefined
      : `Limite diário de ${limitTurns} turnos atingido no plano ${entitlements.plan}. Faça upgrade para liberar mais mensagens e ações do Agente.`,
  };
}
