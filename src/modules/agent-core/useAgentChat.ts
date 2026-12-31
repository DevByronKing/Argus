'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Flashcard, SubscriptionPlan } from '@/lib/types';
import { createAgentClient } from './client';
import type {
  AgentActionAdapter,
  AgentAppOrigin,
  AgentConversationSummary,
  AgentExamContext,
  AgentPlatformAdapter,
  AgentQuickAction,
  AgentQuotaStatus,
  AgentStudentContext,
  AgentToolExecutionResult,
  AgentToolName,
} from './types';

export interface AgentUiMessage {
  id: string;
  sender: 'user' | 'assistant' | 'tool';
  text: string;
  timestamp: string;
  quickAction?: AgentQuickAction;
  toolResult?: AgentToolExecutionResult | null;
}

export interface UseAgentChatOptions {
  appOrigin: AgentAppOrigin;
  baseUrl?: string;
  getAccessToken?: () => Promise<string | null> | string | null;
  examContext?: AgentExamContext;
  studentProfile?: AgentStudentContext;
  initialWelcomeText?: string;
  actionAdapter?: AgentActionAdapter;
  platformAdapter?: AgentPlatformAdapter;
}

function makeWelcomeMessage(text?: string): AgentUiMessage[] {
  if (!text) return [];
  return [
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text,
      timestamp: 'Agora',
    },
  ];
}

function formatShortTime(iso?: string): string {
  if (!iso) return 'Agora';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Agora';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Hook agnóstico de plataforma (zero imports de DOM ou Next.js).
 * Reutilizável tanto no Web (Next.js) quanto no Mobile (Expo React Native).
 */
export function useAgentChat(options: UseAgentChatOptions) {
  const {
    appOrigin,
    baseUrl,
    getAccessToken,
    examContext,
    studentProfile,
    initialWelcomeText,
    actionAdapter,
    platformAdapter,
  } = options;

  const [messages, setMessages] = useState<AgentUiMessage[]>(() =>
    makeWelcomeMessage(initialWelcomeText)
  );
  const [conversations, setConversations] = useState<AgentConversationSummary[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [quota, setQuota] = useState<AgentQuotaStatus | null>(null);
  const [plan, setPlan] = useState<SubscriptionPlan>('aspirante');
  const [error, setError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const tokenGetterRef = useRef(getAccessToken);
  const actionAdapterRef = useRef(actionAdapter);
  const platformAdapterRef = useRef(platformAdapter);
  tokenGetterRef.current = getAccessToken;
  actionAdapterRef.current = actionAdapter;
  platformAdapterRef.current = platformAdapter;

  const client = useMemo(
    () =>
      createAgentClient({
        baseUrl,
        appOrigin,
        getAccessToken: () =>
          tokenGetterRef.current ? tokenGetterRef.current() : null,
      }),
    [baseUrl, appOrigin]
  );

  useEffect(() => {
    return () => {
      platformAdapterRef.current?.stopSpeak?.();
    };
  }, []);

  const loadConversations = useCallback(async () => {
    try {
      const data = await client.listConversations();
      if (data.success && Array.isArray(data.conversations)) {
        setConversations(data.conversations);
      }
    } catch {
      // Falha silenciosa offline
    }
  }, [client]);

  const selectConversation = useCallback(
    async (id: string) => {
      setError(null);
      setActiveConversationId(id);
      try {
        const data = await client.getConversationMessages(id);
        if (data.success && Array.isArray(data.messages)) {
          if (data.messages.length === 0) {
            setMessages(makeWelcomeMessage(initialWelcomeText));
            return;
          }
          setMessages(
            data.messages.map((m) => ({
              id: m.id,
              sender: m.role,
              text: m.content,
              timestamp: formatShortTime(m.created_at),
              toolResult:
                Array.isArray(m.tool_calls) && m.tool_calls.length > 0
                  ? m.tool_calls[0]
                  : null,
            }))
          );
        }
      } catch {
        setError('Não foi possível carregar o histórico desta conversa.');
      }
    },
    [client, initialWelcomeText]
  );

  const archiveConversation = useCallback(
    async (id: string) => {
      try {
        const data = await client.archiveConversation(id);
        if (data.success) {
          setConversations((prev) => prev.filter((c) => c.id !== id));
          if (activeConversationId === id) {
            setActiveConversationId(null);
            setMessages(makeWelcomeMessage(initialWelcomeText));
          }
          platformAdapterRef.current?.onHaptic?.('light');
        }
      } catch {
        setError('Falha ao arquivar conversa.');
      }
    },
    [client, activeConversationId, initialWelcomeText]
  );

  const startNewConversation = useCallback(
    (welcomeText?: string) => {
      setActiveConversationId(null);
      setError(null);
      setMessages(makeWelcomeMessage(welcomeText ?? initialWelcomeText));
    },
    [initialWelcomeText]
  );

  const toggleSpeech = useCallback(
    (id: string, text: string) => {
      const adapter = platformAdapterRef.current;
      if (!adapter?.speak) return;

      if (speakingId === id) {
        adapter.stopSpeak?.();
        setSpeakingId(null);
        return;
      }

      adapter.stopSpeak?.();
      setSpeakingId(id);
      adapter.speak(id, text);
    },
    [speakingId]
  );

  const sendMessage = useCallback(
    async (
      rawQuery: string,
      opts?: { requestedTool?: AgentToolName; toolPayload?: Record<string, unknown> }
    ) => {
      const query = rawQuery.trim();
      if (!query || isTyping) return;

      setError(null);
      const userMsg: AgentUiMessage = {
        id: `user-${Date.now()}`,
        sender: 'user',
        text: query,
        timestamp: 'Agora',
      };

      const historySnapshot = messages
        .slice(-6)
        .map((m) => ({ sender: m.sender, text: m.text }));

      setMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      try {
        const res = await client.sendMessage({
          query,
          conversationId: activeConversationId || undefined,
          appOrigin,
          requestedTool: opts?.requestedTool,
          toolPayload: opts?.toolPayload,
          examContext,
          studentProfile,
          history: historySnapshot,
        });

        if (res.quota) setQuota(res.quota);
        if (res.plan) setPlan(res.plan);
        if (res.conversationId) setActiveConversationId(res.conversationId);

        if (!res.success) {
          platformAdapterRef.current?.onHaptic?.('warning');
          setError(res.error || 'Não foi possível concluir a requisição.');
          setMessages((prev) => [
            ...prev,
            {
              id: `bot-err-${Date.now()}`,
              sender: 'assistant',
              text: res.error || 'Não foi possível processar sua pergunta agora.',
              timestamp: 'Agora',
            },
          ]);
          return;
        }

        const quickAction =
          res.quickAction ||
          (res.recommendedAction
            ? {
                label: res.recommendedAction.label,
                actionTab: res.recommendedAction.tab,
              }
            : undefined);

        if (
          res.toolResult?.ok &&
          res.toolResult.tool === 'save_flashcard_sm2' &&
          (res.toolResult.data as { flashcard?: Flashcard })?.flashcard
        ) {
          const card = (res.toolResult.data as { flashcard: Flashcard }).flashcard;
          actionAdapterRef.current?.onFlashcardSaved?.(card);
        }

        platformAdapterRef.current?.onHaptic?.('success');

        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: 'assistant',
            text: res.text || res.reply || 'Aqui está a explicação solicitada.',
            timestamp: 'Agora',
            quickAction,
            toolResult: res.toolResult || null,
          },
        ]);

        if (res.conversationId) {
          void loadConversations();
        }
      } catch {
        platformAdapterRef.current?.onHaptic?.('warning');
        const banca = examContext?.banca || studentProfile?.targetBanca || 'Cebraspe';
        const fallback = `Estou em modo offline temporário. Pela ótica da banca **${banca}**, valide sempre a literalidade da lei e a jurisprudência pacificada antes de marcar a alternativa.`;
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-fallback-${Date.now()}`,
            sender: 'assistant',
            text: fallback,
            timestamp: 'Agora',
            quickAction: { label: 'Abrir Simulador', actionTab: 'simulator' },
          },
        ]);
      } finally {
        setIsTyping(false);
      }
    },
    [
      isTyping,
      messages,
      client,
      activeConversationId,
      appOrigin,
      examContext,
      studentProfile,
      loadConversations,
    ]
  );

  return {
    messages,
    conversations,
    activeConversationId,
    isTyping,
    quota,
    plan,
    error,
    speakingId,
    setSpeakingId,
    sendMessage,
    loadConversations,
    selectConversation,
    archiveConversation,
    startNewConversation,
    toggleSpeech,
  };
}
