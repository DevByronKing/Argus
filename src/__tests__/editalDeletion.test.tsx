import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';
import { INITIAL_EXAMS } from '@/lib/mockData';
import {
  softDeleteExamNotice,
  restoreExamNotice,
} from '@/components/edital-parser/editalArchive';
import { EditalParser } from '@/components/EditalParser';

describe('Exclusão segura (Soft Delete) e restauração de editais — editalArchive', () => {
  it('arquiva o edital selecionado via Soft Delete (isDeleted=true) e reatribui selecionado e padrão', () => {
    const sample = INITIAL_EXAMS.slice(0, 3);
    const target = sample[0];
    const result = softDeleteExamNotice(sample, target.id, target.id, target.id);

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.archivedExam.id).toBe(target.id);
    expect(result.archivedExam.isDeleted).toBe(true);
    expect(result.archivedExam.deletedAt).toBeTruthy();
    expect(result.remainingExams.length).toBe(2);
    expect(result.remainingExams.some((e) => e.id === target.id)).toBe(false);
    expect(result.nextSelectedExam.id).toBe(sample[1].id);
    expect(result.nextDefaultExamId).toBe(sample[1].id);
  });

  it('impede excluir o último edital ativo para evitar estado vazio na plataforma', () => {
    const single = [INITIAL_EXAMS[0]];
    const result = softDeleteExamNotice(single, single[0].id, single[0].id, single[0].id);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toContain('ao menos 1 edital ativo');
  });

  it('restaura um edital arquivado limpando isDeleted/deletedAt', () => {
    const sample = INITIAL_EXAMS.slice(0, 2);
    const deleted = softDeleteExamNotice(sample, sample[0].id, sample[0].id, sample[0].id);
    expect(deleted.ok).toBe(true);
    if (!deleted.ok) return;

    const restored = restoreExamNotice(
      deleted.remainingExams,
      [deleted.archivedExam],
      sample[0].id
    );

    expect(restored.restoredExam).toBeTruthy();
    expect(restored.restoredExam?.isDeleted).toBeUndefined();
    expect(restored.restoredExam?.deletedAt).toBeUndefined();
    expect(restored.nextActiveExams.length).toBe(2);
    expect(restored.nextArchivedExams.length).toBe(0);
  });
});

describe('EditalParser — Botões de Exclusão e Restauração na aba Meu Edital Organizado', () => {
  it('renderiza botão de excluir nos cards, ação Excluir Edital no cabeçalho e barra de restauração', () => {
    const active = INITIAL_EXAMS.slice(0, 2);
    const archived = [{ ...INITIAL_EXAMS[2], isDeleted: true, deletedAt: new Date().toISOString() }];

    const html = renderToStaticMarkup(
      <EditalParser
        exams={active}
        selectedExam={active[0]}
        defaultExamId={active[0].id}
        onSelectExam={vi.fn()}
        onSetDefaultExam={vi.fn()}
        onGenerateCycle={vi.fn()}
        onAddCustomExam={vi.fn()}
        onDeleteExam={vi.fn()}
        archivedExams={archived}
        onRestoreExam={vi.fn()}
        userPlan="pro"
      />
    );

    expect(html).toContain(`aria-label="Excluir edital ${active[0].title}"`);
    expect(html).toContain(`aria-label="Excluir edital ${active[1].title}"`);
    expect(html).toContain('Excluir Edital');
    expect(html).toContain('1 edital excluído');
    expect(html).toContain('Restaurar');

    const singleHtml = renderToStaticMarkup(
      <EditalParser
        exams={[active[0]]}
        selectedExam={active[0]}
        defaultExamId={active[0].id}
        onSelectExam={vi.fn()}
        onSetDefaultExam={vi.fn()}
        onGenerateCycle={vi.fn()}
        onAddCustomExam={vi.fn()}
        onDeleteExam={vi.fn()}
        userPlan="pro"
      />
    );
    expect(singleHtml).toContain('aria-disabled="true"');
  });
});
