'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Layers,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AgentActionAdapter,
  AgentQuotaStatus,
} from '@/modules/agent-core';
import type { AgentUiMessage } from '@/modules/agent-core/useAgentChat';
import type { Flashcard, QuestionOption } from '@/lib/types';

export interface AgentQuickPrompt {
  label: string;
  prompt: string;
}

export interface AgentChatViewProps {
  variant: 'drawer' | 'fullscreen';
  assistantName: string;
  banca: string;
  messages: AgentUiMessage[];
  isTyping: boolean;
  quota: AgentQuotaStatus | null;
  speakingId: string | null;
  onSend: (query: string) => void;
  onToggleSpeech?: (id: string, text: string) => void;
  actionAdapter?: AgentActionAdapter;
  quickPrompts?: AgentQuickPrompt[];
}

interface InlineDrillQuestion {
  id: string;
  banca: string;
  subjectName: string;
  topicName: string;
  statement: string;
  options: QuestionOption[];
  codeCitation?: string;
}

const InlineDrillCard: React.FC<{
  question: InlineDrillQuestion;
  onStartFull?: (id: string) => void;
}> = ({ question, onStartFull }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedOpt = question.options.find((o) => o.id === selectedId);
  const isRevealed = Boolean(selectedOpt);

  return (
    <div className="mt-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-[var(--brand-primary)]">
          {question.banca} · {question.subjectName}
        </span>
        {question.codeCitation && (
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            {question.codeCitation}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        {question.options.map((opt, idx) => {
          const isSelected = selectedId === opt.id;
          const isCorrect = Boolean(opt.isCorrect);
          const badge =
            opt.id.length <= 2 ? opt.id.toUpperCase() : String.fromCharCode(65 + idx);
          let style =
            'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]';

          if (isRevealed) {
            if (isCorrect) {
              style =
                'bg-[var(--status-success-bg)] border-[var(--status-success)] text-[var(--status-success)]';
            } else if (isSelected && !isCorrect) {
              style =
                'bg-[var(--status-error-bg)] border-[var(--status-error)] text-[var(--status-error)]';
            } else {
              style =
                'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-65';
            }
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={isRevealed}
              onClick={() => setSelectedId(opt.id)}
              className={`min-h-[44px] w-full rounded-lg border px-3 py-2 text-left text-xs font-medium flex items-start gap-2 transition-colors cursor-pointer disabled:cursor-default ${style}`}
            >
              <span className="font-mono font-bold shrink-0">{badge}</span>
              <span className="flex-1 leading-snug">{opt.text}</span>
              {isRevealed && isCorrect && <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />}
              {isRevealed && isSelected && !isCorrect && <X className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {isRevealed && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <span
            className={`font-bold ${
              selectedOpt?.isCorrect
                ? 'text-[var(--status-success)]'
                : 'text-[var(--status-error)]'
            }`}
          >
            {selectedOpt?.isCorrect
              ? 'Acerto blindado! Continue no ritmo.'
              : 'Caiu na pegadinha — revise a fundamentação.'}
          </span>
          {onStartFull && (
            <button
              type="button"
              onClick={() => onStartFull(question.id)}
              className="font-bold text-[var(--brand-primary)] hover:underline cursor-pointer"
            >
              Abrir na Arena →
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const InlineFlashcardCard: React.FC<{ card: Flashcard; persisted?: boolean }> = ({
  card,
  persisted,
}) => (
  <div className="mt-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-3 space-y-1.5">
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="inline-flex items-center gap-1.5 font-bold text-[var(--brand-accent)]">
        <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Flashcard SM-2
      </span>
      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[var(--text-muted)]">
        {persisted && <CheckCircle2 className="w-3 h-3 text-[var(--status-success)]" aria-hidden="true" />}
        {persisted ? 'Sincronizado' : 'Local'}
      </span>
    </div>
    <p className="text-xs font-bold text-[var(--text-primary)]">{card.front}</p>
    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{card.back}</p>
    <p className="text-[11px] font-mono text-[var(--text-muted)]">
      {card.subjectName} · próxima revisão: {card.nextReviewDate}
    </p>
  </div>
);

function renderRichLines(text: string, isUser: boolean) {
  return text
    .split(/\n+/)
    .map((raw) => raw.trim())
    .filter((line) => line && line !== '---')
    .map((line, lIdx) => {
      const cleanHeading = line.replace(/^#{1,4}\s*/, '');
      const isHeading =
        /^#{1,4}\s+/.test(line) ||
        /^\*\*(Resposta Direta|Fundamentação|Base Legal|Como cai na prova|Briefing de Hoje)[^*]*\*\*$/i.test(
          line
        );
      const isQuote = line.startsWith('>');
      const isTrap = /^(⚠️|⚠|\*\*Como cai|\*\*Pegadinha|\*\*Armadilha)/i.test(line);
      const isBullet = /^[•*-]\s+|^\d+\.\s+/.test(line);

      const renderBold = (str: string) =>
        str.split(/(\*\*[^*]+\*\*)/g).map((part, pIdx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong
              key={pIdx}
              className={
                isUser ? 'font-bold text-current' : 'font-bold text-[var(--text-primary)]'
              }
            >
              {part.slice(2, -2)}
            </strong>
          ) : (
            <React.Fragment key={pIdx}>{part.replace(/\*/g, '')}</React.Fragment>
          )
        );

      if (isUser) return <p key={lIdx}>{renderBold(line)}</p>;
      if (isHeading) {
        return (
          <h4
            key={lIdx}
            className="text-xs font-extrabold uppercase tracking-wide text-[var(--brand-primary)] pt-1"
          >
            {cleanHeading.replace(/\*\*/g, '')}
          </h4>
        );
      }
      if (isQuote) {
        return (
          <blockquote
            key={lIdx}
            className="p-2.5 rounded-lg bg-[var(--brand-primary-subtle)] border-l-2 border-[var(--brand-primary)] text-xs italic text-[var(--text-primary)]"
          >
            {renderBold(line.replace(/^>\s*/, ''))}
          </blockquote>
        );
      }
      if (isTrap) {
        return (
          <div
            key={lIdx}
            className="p-2.5 rounded-lg bg-[var(--status-warning-bg)] border border-[var(--status-warning)] text-xs text-[var(--status-warning)]"
          >
            {renderBold(line)}
          </div>
        );
      }
      if (isBullet) {
        return (
          <div key={lIdx} className="flex items-start gap-1.5 pl-0.5">
            <span className="text-[var(--brand-primary)] font-bold" aria-hidden="true">
              •
            </span>
            <span className="flex-1">{renderBold(line.replace(/^[•*-]\s+/, ''))}</span>
          </div>
        );
      }
      return (
        <p key={lIdx} className="leading-relaxed">
          {renderBold(line)}
        </p>
      );
    });
}

export const AgentChatView: React.FC<AgentChatViewProps> = ({
  variant,
  assistantName,
  banca,
  messages,
  isTyping,
  quota,
  speakingId,
  onSend,
  onToggleSpeech,
  actionAdapter,
  quickPrompts,
}) => {
  const [inputQuery, setInputQuery] = useState('');

  const defaultPrompts: AgentQuickPrompt[] = [
    { label: 'O que estudar hoje?', prompt: 'O que estudar hoje?' },
    {
      label: `Pegadinha da ${banca}`,
      prompt: `Me testa em uma pegadinha da ${banca}`,
    },
    {
      label: 'Art. 5º CF/88 e armadilhas',
      prompt: 'O que diz o art. 5º da CF/88 e quais as pegadinhas?',
    },
    {
      label: 'Criar flashcard SM-2',
      prompt: 'Transforma em flashcard: prazos de posse (30d) e exercício (15d) na Lei 8.112/90',
    },
  ];

  // Lei de Hick: no máximo 4 atalhos rápidos simultâneos
  const chips = (quickPrompts && quickPrompts.length > 0 ? quickPrompts : defaultPrompts).slice(
    0,
    4
  );

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputQuery.trim();
    if (!trimmed || isTyping) return;
    setInputQuery('');
    onSend(trimmed);
  };

  const quotaLabel = quota
    ? quota.limitTurns === -1
      ? 'Ilimitado'
      : `${quota.remainingTurns}/${quota.limitTurns} turnos hoje`
    : null;

  const isFullscreen = variant === 'fullscreen';

  return (
    <div
      className={`flex flex-col font-sans ${
        isFullscreen ? 'h-full min-h-0' : 'h-full min-h-0'
      }`}
    >
      {/* Área rolável de mensagens */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto ${
          isFullscreen ? 'px-4 sm:px-6 py-4' : 'px-3 py-3'
        } space-y-4`}
      >
        {/* Atalhos rápidos + Badge de Quota */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Ações rápidas ({banca})
            </span>
            {quotaLabel && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[var(--surface-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                {quotaLabel}
              </span>
            )}
          </div>
          <div
            className={`grid gap-1.5 ${
              isFullscreen ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                disabled={isTyping}
                onClick={() => onSend(chip.prompt)}
                className="min-h-[40px] px-3 py-2 rounded-xl text-left text-xs font-semibold bg-[var(--surface-elevated)] hover:border-[var(--brand-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <span className="truncate">{chip.label}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        {/* Thread de mensagens */}
        <div className="space-y-3" role="log" aria-live="polite">
          {messages.map((m) => {
            const isUser = m.sender === 'user';
            const drillQuestion =
              m.toolResult?.ok &&
              m.toolResult.tool === 'start_trap_drill' &&
              (m.toolResult.data as { question?: InlineDrillQuestion })?.question
                ? (m.toolResult.data as { question: InlineDrillQuestion }).question
                : null;
            const savedCard =
              m.toolResult?.ok &&
              m.toolResult.tool === 'save_flashcard_sm2' &&
              (m.toolResult.data as { flashcard?: Flashcard })?.flashcard
                ? (m.toolResult.data as { flashcard: Flashcard }).flashcard
                : null;

            return (
              <div
                key={m.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`${
                    isFullscreen ? 'max-w-[92%] sm:max-w-[82%]' : 'max-w-[94%]'
                  } p-3.5 rounded-2xl text-xs leading-relaxed border ${
                    isUser
                      ? 'bg-[var(--brand-primary)] text-[var(--text-on-brand)] border-transparent rounded-br-sm'
                      : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] rounded-bl-sm shadow-[var(--shadow-sm)]'
                  }`}
                >
                  <div className="space-y-2">{renderRichLines(m.text, isUser)}</div>

                  {drillQuestion && (
                    <InlineDrillCard
                      question={drillQuestion}
                      onStartFull={(qId) =>
                        actionAdapter?.onStartDrill
                          ? actionAdapter.onStartDrill(qId)
                          : actionAdapter?.onNavigateTab?.('simulator')
                      }
                    />
                  )}

                  {savedCard && (
                    <InlineFlashcardCard
                      card={savedCard}
                      persisted={Boolean(m.toolResult?.persisted)}
                    />
                  )}

                  {!isUser && (onToggleSpeech || m.quickAction) && (
                    <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                      {onToggleSpeech ? (
                        <button
                          type="button"
                          onClick={() => onToggleSpeech(m.id, m.text)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                            speakingId === m.id
                              ? 'bg-[var(--brand-primary)] text-[var(--text-on-brand)] border-transparent'
                              : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)]'
                          }`}
                        >
                          {speakingId === m.id ? (
                            <VolumeX className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <Volume2 className="w-3 h-3" aria-hidden="true" />
                          )}
                          <span>{speakingId === m.id ? 'Pausar' : 'Ouvir'}</span>
                        </button>
                      ) : (
                        <span />
                      )}

                      {m.quickAction && (
                        <button
                          type="button"
                          onClick={() => {
                            if (actionAdapter?.onNavigateTab) {
                              actionAdapter.onNavigateTab(m.quickAction!.actionTab);
                            } else if (actionAdapter?.onOpenDeepLink) {
                              actionAdapter.onOpenDeepLink(
                                `/?tab=${encodeURIComponent(m.quickAction!.actionTab)}`
                              );
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--brand-primary-muted)] text-[var(--brand-primary)] text-[11px] font-bold cursor-pointer hover:opacity-90"
                        >
                          <span>{m.quickAction.label}</span>
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <span className="text-[11px] text-[var(--text-muted)] mt-1 px-1 font-mono">
                  {m.timestamp}
                </span>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-[var(--brand-primary)] p-2 font-semibold">
              <Sparkles className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>{assistantName} analisando banca e lei seca...</span>
            </div>
          )}
        </div>
      </div>

      {/* Composer — único CTA sólido primário >= 48px (Fitts + Von Restorff) */}
      <form
        onSubmit={handleSubmit}
        className={`shrink-0 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] ${
          isFullscreen ? 'p-3 sm:p-4' : 'p-3'
        }`}
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={`Pergunte algo para a banca ${banca}...`}
            aria-label="Digite sua pergunta para o Tutor IA"
            className="flex-1 min-h-[48px] rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)]"
          />
          <button
            id="agent-chat-send"
            type="submit"
            disabled={!inputQuery.trim() || isTyping}
            aria-label="Enviar pergunta"
            className="min-h-[48px] min-w-[48px] px-4 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-45 text-[var(--text-on-brand)] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            {isFullscreen && <span className="hidden sm:inline text-sm">Enviar</span>}
          </button>
        </div>
      </form>
    </div>
  );
};
