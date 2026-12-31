import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import { AgentChatView, type AgentUiMessage } from '@/modules/agent-ui';
import { AICopilotDrawer } from '@/components/AICopilotDrawer';
import { ArgusTutorApp } from '@/components/tutor/ArgusTutorApp';
import { INITIAL_METRICS } from '@/lib/examsCatalog';

const SAMPLE_MESSAGES: AgentUiMessage[] = [
  {
    id: 'm1',
    sender: 'assistant',
    text: 'Olá! Pronto para desarmar pegadinhas da **FGV**?',
    timestamp: 'Agora',
  },
  {
    id: 'm2',
    sender: 'assistant',
    text: 'Mini-drill preparado:',
    timestamp: '14:02',
    toolResult: {
      tool: 'start_trap_drill',
      ok: true,
      summary: 'Questão estilo FGV carregada.',
      data: {
        question: {
          id: 'q-drill-1',
          banca: 'FGV',
          subjectName: 'Direito Administrativo',
          topicName: 'Atos Administrativos',
          statement: 'A anulação de ato ilegal ocorre por:',
          codeCitation: 'Súmula 473 STF',
          options: [
            { id: 'a', text: 'Ilegalidade', isCorrect: true },
            { id: 'b', text: 'Conveniência', isCorrect: false },
          ],
        },
      },
    },
  },
  {
    id: 'm3',
    sender: 'assistant',
    text: 'Flashcard SM-2 criado!',
    timestamp: '14:03',
    toolResult: {
      tool: 'save_flashcard_sm2',
      ok: true,
      summary: 'Salvo com revisão para amanhã.',
      data: {
        flashcard: {
          id: 'fc-1',
          subjectName: 'Direito Constitucional',
          topicName: 'Art. 5º',
          front: 'Exceção de flagrante delito no domicílio?',
          back: 'Pode entrar a qualquer hora do dia ou da noite.',
          intervalDays: 1,
          repetitions: 0,
          easeFactor: 2.5,
          nextReviewDate: '2027-03-11',
        },
      },
    },
  },
];

describe('AgentChatView (drawer & fullscreen)', () => {
  it('renderiza <= 4 chips rápidos, botão #agent-chat-send >= 48px e cards inline de drill/flashcard', () => {
    const html = renderToStaticMarkup(
      React.createElement(AgentChatView, {
        variant: 'fullscreen',
        assistantName: 'Argus Tutor',
        banca: 'FGV',
        messages: SAMPLE_MESSAGES,
        isTyping: false,
        quota: {
          plan: 'pro',
          allowed: true,
          dailyTurnsLimit: 120,
          usedTurns: 2,
          remainingTurns: 118,
          dailyFlashcardsLimit: 50,
        },
        speakingId: null,
        onSend: vi.fn(),
        quickPrompts: [
          { label: 'Chip 1', prompt: 'p1' },
          { label: 'Chip 2', prompt: 'p2' },
          { label: 'Chip 3', prompt: 'p3' },
          { label: 'Chip 4', prompt: 'p4' },
          { label: 'Chip 5 extra', prompt: 'p5' },
        ],
      })
    );

    expect(html).toContain('id="agent-chat-send"');
    expect(html).toContain('min-h-[48px]');
    expect(html).toContain('Chip 1');
    expect(html).toContain('Chip 4');
    expect(html).not.toContain('Chip 5 extra');
    expect(html).toContain('Súmula 473 STF');
    expect(html).toContain('Ilegalidade');
    expect(html).toContain('Exceção de flagrante delito no domicílio?');
    expect(html).toContain('2027-03-11');
    expect(html).toContain('118');
  });

  it('renderiza variant drawer sem erros', () => {
    const html = renderToStaticMarkup(
      React.createElement(AgentChatView, {
        variant: 'drawer',
        assistantName: 'Coruja Argus',
        banca: 'Cebraspe',
        messages: SAMPLE_MESSAGES.slice(0, 1),
        isTyping: false,
        quota: null,
        speakingId: null,
        onSend: vi.fn(),
      })
    );

    expect(html).toContain('id="agent-chat-send"');
    expect(html).toContain('Ações rápidas (Cebraspe)');
    expect(html).toContain('grid-cols-1');
    expect(html).toContain('Pergunte algo para a banca Cebraspe...');
  });
});

describe('AICopilotDrawer & ArgusTutorApp', () => {
  it('AICopilotDrawer renderiza aberto com atalho para /tutor e fechado sem HTML', () => {
    const openHtml = renderToStaticMarkup(
      React.createElement(AICopilotDrawer, {
        isOpen: true,
        onClose: vi.fn(),
        metrics: INITIAL_METRICS,
        pendingMistakesCount: 3,
        onNavigateTab: vi.fn(),
      })
    );

    expect(openHtml).toContain('href="/tutor"');
    expect(openHtml).toContain('id="agent-chat-send"');
    expect(openHtml).not.toContain('bg-white/98');

    const closedHtml = renderToStaticMarkup(
      React.createElement(AICopilotDrawer, {
        isOpen: false,
        onClose: vi.fn(),
        metrics: INITIAL_METRICS,
        pendingMistakesCount: 0,
        onNavigateTab: vi.fn(),
      })
    );
    expect(closedHtml).toBe('');
  });

  it('ArgusTutorApp renderiza cabeçalho Argus Tutor, seletor de banca, sidebar de conversas e link para Cockpit Argus', () => {
    const html = renderToStaticMarkup(React.createElement(ArgusTutorApp));

    expect(html).toContain('Argus Tutor');
    expect(html).toContain('<select');
    expect(html).toContain('Abrir Cockpit Argus');
    expect(html).toContain('href="/"');
    expect(html).toContain('Nova conversa');
    expect(html).toContain('id="agent-chat-send"');
  });
});

describe('Portabilidade de src/modules/agent-ui', () => {
  it('não importa next/server nem next/headers', () => {
    const dir = path.join(process.cwd(), 'src/modules/agent-ui');
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'));
    expect(files.length).toBeGreaterThanOrEqual(2);
    for (const file of files) {
      const content = fs.readFileSync(path.join(dir, file), 'utf8');
      expect(content).not.toMatch(/from\s+['"]next\/(server|headers)['"]/);
    }
  });
});
