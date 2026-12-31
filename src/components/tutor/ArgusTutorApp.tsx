'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Crown,
  Menu,
  MessageSquarePlus,
  Moon,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { AgentChatView, useAgentChat } from '@/modules/agent-ui';
import { BANCAS_ORDER } from '@/components/landing/trapQuestionsData';
import { getAgentEntitlements } from '@/modules/agent-core';

const BANCA_LABELS: Record<string, string> = {
  CEBRASPE: 'Cebraspe',
  FGV: 'FGV',
  FCC: 'FCC',
  VUNESP: 'Vunesp',
  CESGRANRIO: 'Cesgranrio',
  IBFC: 'IBFC',
  'INSTITUTO AOCP': 'Instituto AOCP',
  QUADRIX: 'Quadrix',
};

const ORIGIN_BADGE: Record<string, string> = {
  argus_main: 'Web',
  argus_mobile: 'Mobile',
  argus_agent: 'Tutor',
  argus_agent_mobile: 'Tutor App',
};

export const ArgusTutorApp: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const metrics = useStudyStore((s) => s.metrics);
  const flashcards = useStudyStore((s) => s.flashcards);
  const mistakes = useStudyStore((s) => s.mistakes);

  const [banca, setBanca] = useState<string>(profile?.targetBanca || 'Cebraspe');
  const [isDark, setIsDark] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      setIsDark(document.documentElement.classList.contains('dark'));
    }
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(next ? 'dark' : 'light');
      document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleToggleSpeech = (targetId: string, textToSpeak: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === targetId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak.replace(/[*#_`]/g, ''));
    utterance.lang = 'pt-BR';
    utterance.rate = 1.05;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(targetId);
    window.speechSynthesis.speak(utterance);
  };

  const platformAdapter = useMemo(
    () => ({
      speak: (id: string, text: string) => handleToggleSpeech(id, text),
      stopSpeak: () => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        setSpeakingId(null);
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [speakingId]
  );

  const actionAdapter = useMemo(
    () => ({
      onNavigateTab: (tab: string) => {
        if (typeof window !== 'undefined') {
          window.location.assign(`/?tab=${encodeURIComponent(tab)}`);
        }
      },
      onOpenDeepLink: (path: string) => {
        if (typeof window !== 'undefined') {
          window.location.assign(path);
        }
      },
      onStartDrill: () => {
        if (typeof window !== 'undefined') {
          window.location.assign('/?tab=simulator');
        }
      },
      onFlashcardSaved: () => {
        showToast('Flashcard SM-2 criado e pronto para revisão.');
      },
    }),
    []
  );

  const examContext = useMemo(
    () => ({
      title: profile?.targetExamTitle || 'Concurso Público',
      banca,
      daysRemaining: 0,
    }),
    [profile?.targetExamTitle, banca]
  );

  const studentProfile = useMemo(
    () => ({
      name: profile?.name || user?.name,
      warName: profile?.warName,
      targetExamTitle: profile?.targetExamTitle,
      targetBanca: banca,
      weakSubject: profile?.weakSubject,
      focusSubjects: profile?.focusSubjects,
      metrics,
      flashcards,
      mistakes,
      onboardingCompleted: true,
    }),
    [profile, user?.name, banca, metrics, flashcards, mistakes]
  );

  const agentChat = useAgentChat({
    appOrigin: 'argus_agent',
    getAccessToken: () => useAuthStore.getState().token,
    examContext,
    studentProfile,
    initialWelcomeText: `**Argus Tutor pronto (${banca})**\n\nSeu agente de IA de bolso conectado ao mesmo banco e conta do Argus (Web + Mobile).\n• Pergunte qualquer artigo ou súmula\n• Peça *"Me testa em uma pegadinha da ${banca}"*\n• Transforme qualquer explicação em **Flashcard SM-2**`,
    actionAdapter,
    platformAdapter,
  });

  useEffect(() => {
    if (isAuthenticated) {
      void agentChat.loadConversations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const entitlements = agentChat.quota?.entitlements || getAgentEntitlements(agentChat.plan);
  const quotaText =
    entitlements.dailyTurnsLimit === -1
      ? 'Turnos ilimitados'
      : agentChat.quota
      ? `${agentChat.quota.remainingTurns}/${entitlements.dailyTurnsLimit} turnos restantes`
      : `Até ${entitlements.dailyTurnsLimit} turnos/dia`;

  const themeOverrideStyle: React.CSSProperties = isDark
    ? ({
        '--brand-primary': '#38BDF8',
        '--brand-primary-hover': '#7DD3FC',
        '--brand-primary-muted': 'rgba(56, 189, 248, 0.16)',
        '--brand-primary-subtle': 'rgba(56, 189, 248, 0.08)',
        '--border-focus': '#38BDF8',
        '--text-on-brand': '#080C14',
      } as React.CSSProperties)
    : ({
        '--brand-primary': '#0284C7',
        '--brand-primary-hover': '#0369A1',
        '--brand-primary-muted': 'rgba(2, 132, 199, 0.12)',
        '--brand-primary-subtle': '#F0F9FF',
        '--border-focus': '#0284C7',
        '--text-on-brand': '#FFFFFF',
      } as React.CSSProperties);

  const sidebarContent = (
    <div className="flex flex-col h-full p-4 gap-4 bg-[var(--surface-card)] border-r border-[var(--border-subtle)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogo size={32} />
          <div className="min-w-0">
            <p className="text-sm font-black text-[var(--text-primary)] truncate">
              Argus Tutor
            </p>
            <p className="text-[11px] font-semibold text-[var(--text-muted)] truncate">
              Agente Web &amp; Mobile
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Fechar histórico"
          className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          agentChat.startNewConversation();
          setIsSidebarOpen(false);
        }}
        className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--surface-elevated)] hover:border-[var(--brand-primary)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <MessageSquarePlus className="w-4 h-4 text-[var(--brand-primary)]" aria-hidden="true" />
        <span>Nova conversa</span>
      </button>

      {/* Histórico sincronizado */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-1">
          Conversas ({agentChat.conversations.length})
        </p>

        {agentChat.conversations.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] px-1 leading-relaxed">
            {isAuthenticated
              ? 'Suas conversas aparecerão aqui e sincronizam com o Argus Web e Mobile.'
              : 'Entre na sua conta no Cockpit para sincronizar o histórico entre Web e Mobile.'}
          </p>
        ) : (
          <ul className="space-y-1.5">
            {agentChat.conversations.map((conv) => {
              const active = agentChat.activeConversationId === conv.id;
              return (
                <li
                  key={conv.id}
                  className={`group flex items-center gap-1 rounded-xl border p-1.5 transition-colors ${
                    active
                      ? 'bg-[var(--brand-primary-subtle)] border-[var(--brand-primary)]'
                      : 'bg-transparent border-transparent hover:bg-[var(--surface-elevated)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      void agentChat.selectConversation(conv.id);
                      setIsSidebarOpen(false);
                    }}
                    className="flex-1 min-w-0 text-left px-1.5 py-1 cursor-pointer"
                  >
                    <span className="block text-xs font-semibold text-[var(--text-primary)] truncate">
                      {conv.title}
                    </span>
                    <span className="block text-[11px] font-mono text-[var(--text-muted)]">
                      {ORIGIN_BADGE[conv.app_origin] || 'Web'}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="Arquivar conversa"
                    onClick={() => {
                      void agentChat.archiveConversation(conv.id);
                    }}
                    className="min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--status-error)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Plano & Quota */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3.5 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-[var(--text-primary)] capitalize">
            <Crown className="w-3.5 h-3.5 text-[var(--status-warning)]" aria-hidden="true" />
            Plano {agentChat.plan}
          </span>
        </div>
        <p className="text-[11px] font-mono text-[var(--text-muted)]">{quotaText}</p>
        <a
          href="/?tab=pricing-plans"
          className="w-full min-h-[40px] rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] text-xs font-bold text-[var(--text-primary)] flex items-center justify-center gap-1.5 transition-colors"
        >
          <span>{agentChat.plan === 'aspirante' ? 'Fazer upgrade' : 'Gerenciar plano'}</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );

  return (
    <div
      className="argus-tutor-shell h-[100dvh] w-full flex overflow-hidden bg-[var(--surface-bg)] text-[var(--text-primary)] font-sans"
      style={themeOverrideStyle}
    >
      {/* Sidebar Desktop */}
      <aside className="hidden lg:block w-72 shrink-0 h-full">{sidebarContent}</aside>

      {/* Sidebar Mobile Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setIsSidebarOpen(false)}
            className="flex-1 bg-black/50 cursor-pointer"
          />
        </div>
      )}

      {/* Área Principal */}
      <div className="flex-1 min-w-0 flex flex-col h-full">
        {/* Header */}
        <header className="shrink-0 px-3 sm:px-5 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Abrir histórico de conversas"
              className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center bg-[var(--surface-elevated)] text-[var(--text-primary)] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-black tracking-tight text-[var(--text-primary)] truncate">
                Argus Tutor
              </h1>
              <p className="hidden sm:block text-[11px] text-[var(--text-muted)] truncate">
                Mesma conta, banco e progresso no Web e Mobile
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Selecionar banca examinadora"
              value={banca}
              onChange={(e) => setBanca(e.target.value)}
              className="min-h-[40px] rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] px-2.5 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-focus)]"
            >
              {BANCAS_ORDER.map((b) => {
                const label = BANCA_LABELS[b] || b;
                return (
                  <option key={b} value={label}>
                    {label}
                  </option>
                );
              })}
            </select>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Alternar tema claro e escuro"
              className="min-h-[40px] min-w-[40px] rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href="/"
              className="min-h-[40px] px-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span className="hidden sm:inline">Abrir Cockpit Argus</span>
              <span className="sm:hidden">Cockpit</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </header>

        {/* Chat Full-Screen */}
        <main className="flex-1 min-h-0 flex flex-col max-w-4xl w-full mx-auto">
          <AgentChatView
            variant="fullscreen"
            assistantName="Argus Tutor"
            banca={banca}
            messages={agentChat.messages}
            isTyping={agentChat.isTyping}
            quota={agentChat.quota}
            speakingId={speakingId}
            onSend={(q) => {
              void agentChat.sendMessage(q);
            }}
            onToggleSpeech={handleToggleSpeech}
            actionAdapter={actionAdapter}
          />
        </main>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
};
