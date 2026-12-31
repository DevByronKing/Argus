import type { SubscriptionPlan, Flashcard, MistakeEntry, UserMetrics } from '@/lib/types';

export type AgentAppOrigin =
  | 'argus_main'
  | 'argus_mobile'
  | 'argus_agent'
  | 'argus_agent_mobile';

export type AgentToolName =
  | 'get_today_briefing'
  | 'lookup_law_and_traps'
  | 'start_trap_drill'
  | 'save_flashcard_sm2'
  | 'diagnose_error_cached';

export interface AgentEntitlements {
  plan: SubscriptionPlan;
  /** -1 representa ilimitado (fair-use) */
  dailyTurnsLimit: number;
  /** -1 representa ilimitado */
  dailyFlashcardsLimit: number;
  allowedTools: AgentToolName[];
  voiceEnabled: boolean;
  photoEnabled: boolean;
  priorityModel: boolean;
}

export interface AgentQuotaStatus {
  allowed: boolean;
  plan: SubscriptionPlan;
  usedTurns: number;
  /** -1 representa ilimitado */
  limitTurns: number;
  /** -1 representa ilimitado */
  remainingTurns: number;
  entitlements: AgentEntitlements;
  upgradeReason?: string;
}

export interface AgentHistoryEntry {
  sender: 'user' | 'assistant' | 'tool';
  text: string;
}

export interface AgentExamContext {
  title?: string;
  banca?: string;
  daysRemaining?: number;
}

export interface AgentStudentContext {
  name?: string;
  warName?: string;
  targetExamTitle?: string;
  targetBanca?: string;
  weakSubject?: string;
  focusSubjects?: string[];
  metrics?: UserMetrics;
  flashcards?: Flashcard[];
  mistakes?: MistakeEntry[];
  onboardingCompleted?: boolean;
}

export interface AgentToolExecutionResult<T = Record<string, unknown>> {
  tool: AgentToolName;
  ok: boolean;
  summary: string;
  data: T;
  persisted?: boolean;
}

export interface AgentQuickAction {
  label: string;
  actionTab: string;
}

export interface AgentChatRequest {
  query: string;
  conversationId?: string;
  appOrigin?: AgentAppOrigin;
  requestedTool?: AgentToolName;
  examContext?: AgentExamContext;
  studentProfile?: AgentStudentContext;
  history?: AgentHistoryEntry[];
  /** Usado apenas por tools explícitas (ex.: save_flashcard_sm2) */
  toolPayload?: Record<string, unknown>;
}

export interface AgentChatResponse {
  success: boolean;
  conversationId: string | null;
  appOrigin: AgentAppOrigin;
  source: 'gemini' | 'argus_knowledge_engine' | 'tool' | 'fallback';
  text: string;
  reply: string;
  toolResult: AgentToolExecutionResult | null;
  quickAction: AgentQuickAction;
  recommendedAction: { label: string; tab: string };
  quota: AgentQuotaStatus;
  plan: SubscriptionPlan;
  error?: string;
  code?: string;
}

export interface AgentConversationSummary {
  id: string;
  app_origin: AgentAppOrigin;
  title: string;
  exam_context: AgentExamContext;
  created_at: string;
  updated_at: string;
}

export interface AgentStoredMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'tool';
  content: string;
  tool_calls: AgentToolExecutionResult[];
  model_used: string | null;
  created_at: string;
}

/**
 * Adaptador de recursos nativos (Web Speech / Expo Speech / Expo Haptics).
 * Mantém `useAgentChat` 100% livre de imports de `window` ou `document`.
 */
export interface AgentPlatformAdapter {
  speak?: (id: string, text: string) => void;
  stopSpeak?: () => void;
  onHaptic?: (kind: 'success' | 'warning' | 'light') => void;
}

/**
 * Adaptador de ações injetado por cada app consumidor (Argus principal vs. Argus Tutor).
 * Permite que a mesma UI/engine abra abas no Cockpit ou renderize cards inline no spin-off.
 */
export interface AgentActionAdapter {
  onNavigateTab?: (tab: string) => void;
  onOpenDeepLink?: (path: string) => void;
  onFlashcardSaved?: (card: Flashcard) => void;
  onStartDrill?: (questionId: string) => void;
}
