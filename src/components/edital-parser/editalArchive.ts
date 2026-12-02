import { executeSafeEntityDeletion } from '@/lib/guardrails';
import type { ExamNotice } from '@/lib/types';

export const CUSTOM_EXAMS_STORAGE_KEY = 'argus_custom_exams';
export const ARCHIVED_EXAM_IDS_STORAGE_KEY = 'argus_archived_exam_ids';
export const ARCHIVED_CUSTOM_EXAMS_STORAGE_KEY = 'argus_archived_custom_exams';

export type SoftDeleteExamResult =
  | {
      ok: true;
      archivedExam: ExamNotice;
      remainingExams: ExamNotice[];
      nextSelectedExam: ExamNotice;
      nextDefaultExamId: string;
    }
  | {
      ok: false;
      reason: string;
    };

/**
 * Executa Soft Delete protegido de um edital na lista do estudante (zero Hard Delete),
 * usando o guardrail central `executeSafeEntityDeletion('exam_notices', ...)` e garantindo
 * que sempre reste ao menos 1 edital ativo na plataforma.
 */
export function softDeleteExamNotice(
  activeExams: ExamNotice[],
  examId: string,
  currentSelectedExamId: string,
  currentDefaultExamId: string
): SoftDeleteExamResult {
  if (activeExams.length <= 1) {
    return {
      ok: false,
      reason: 'Mantenha ao menos 1 edital ativo na sua lista para organizar seus estudos.',
    };
  }

  const target = activeExams.find((e) => e.id === examId);
  if (!target) {
    return {
      ok: false,
      reason: 'Edital não encontrado na lista ativa.',
    };
  }

  const { entity: archivedExam } = executeSafeEntityDeletion('exam_notices', target, {
    userRole: 'student',
  });

  const remainingExams = activeExams.filter((e) => e.id !== examId);
  const fallbackExam = remainingExams[0];

  const nextSelectedExam =
    currentSelectedExamId === examId
      ? fallbackExam
      : remainingExams.find((e) => e.id === currentSelectedExamId) || fallbackExam;

  const nextDefaultExamId =
    currentDefaultExamId === examId ? nextSelectedExam.id : currentDefaultExamId;

  return {
    ok: true,
    archivedExam,
    remainingExams,
    nextSelectedExam,
    nextDefaultExamId,
  };
}

/**
 * Restaura um edital arquivado via Soft Delete de volta à lista ativa do estudante.
 */
export function restoreExamNotice(
  activeExams: ExamNotice[],
  archivedExams: ExamNotice[],
  examId: string
): {
  restoredExam: ExamNotice | null;
  nextActiveExams: ExamNotice[];
  nextArchivedExams: ExamNotice[];
} {
  const target = archivedExams.find((e) => e.id === examId);
  if (!target) {
    return {
      restoredExam: null,
      nextActiveExams: activeExams,
      nextArchivedExams: archivedExams,
    };
  }

  const { isDeleted: _omitDeleted, deletedAt: _omitDeletedAt, ...cleanExam } = target;
  void _omitDeleted;
  void _omitDeletedAt;

  const restoredExam: ExamNotice = cleanExam;
  const nextActiveExams = [
    restoredExam,
    ...activeExams.filter((e) => e.id !== restoredExam.id),
  ];
  const nextArchivedExams = archivedExams.filter((e) => e.id !== examId);

  return {
    restoredExam,
    nextActiveExams,
    nextArchivedExams,
  };
}

export function loadArchivedExamIds(): string[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(ARCHIVED_EXAM_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveArchivedExamIds(ids: string[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(ARCHIVED_EXAM_IDS_STORAGE_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {}
}

export function loadArchivedCustomExams(): ExamNotice[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(ARCHIVED_CUSTOM_EXAMS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveArchivedCustomExams(exams: ExamNotice[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(ARCHIVED_CUSTOM_EXAMS_STORAGE_KEY, JSON.stringify(exams));
  } catch {}
}
