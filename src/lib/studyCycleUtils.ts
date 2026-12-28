import { ExamNotice, DailyScheduleItem, StudyMethodology } from '@/lib/types';

const PT_WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const PT_MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function formatRealPtDate(baseDate: Date, offsetDays: number): { label: string; dateStr: string } {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offsetDays);
  const wd = PT_WEEKDAYS[d.getDay()];
  const label = offsetDays === 0 ? `Hoje (${wd})` : offsetDays === 1 ? `Amanhã (${wd})` : wd;
  return {
    label,
    dateStr: `${String(d.getDate()).padStart(2, '0')} ${PT_MONTHS[d.getMonth()]} ${d.getFullYear()}`,
  };
}

export const generateDynamicSchedule = (
  exam: ExamNotice,
  dailyHours: number = 4,
  weakSubject?: string,
  methodology: StudyMethodology = 'ciclo_meirelles',
  weekNumber: number = 1,
  focusSubjects?: string[],
  referenceDate: Date = new Date()
): DailyScheduleItem[] => {
  const subjects =
    exam?.subjects && exam.subjects.length > 0
      ? exam.subjects
      : [
          {
            id: 'sub-def-1',
            name: 'Conhecimentos Específicos',
            weight: 3,
            relevancePercentage: 50,
            totalTopics: 3,
            topics: [{ id: 't-1', name: 'Tópicos Críticos do Edital', frequencyInBanca: 'Alta' as const, accuracyRate: 0, status: 'Não Estudado' as const }],
          },
          {
            id: 'sub-def-2',
            name: 'Língua Portuguesa',
            weight: 2,
            relevancePercentage: 30,
            totalTopics: 2,
            topics: [{ id: 't-2', name: 'Interpretação e Gramática', frequencyInBanca: 'Alta' as const, accuracyRate: 0, status: 'Não Estudado' as const }],
          },
        ];

  const focusTokens = [...(weakSubject ? [weakSubject] : []), ...(Array.isArray(focusSubjects) ? focusSubjects : [])]
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const isFocused = (name: string) => {
    const low = name.toLowerCase();
    return focusTokens.some((tok) => low.includes(tok) || tok.includes(low));
  };

  const sortedSubjects = [...subjects].sort((a, b) => {
    const aWeak = Boolean(weakSubject && a.name.toLowerCase().includes(weakSubject.toLowerCase()));
    const bWeak = Boolean(weakSubject && b.name.toLowerCase().includes(weakSubject.toLowerCase()));
    if (aWeak !== bWeak) return aWeak ? -1 : 1;
    const aFoc = isFocused(a.name);
    const bFoc = isFocused(b.name);
    if (aFoc !== bFoc) return aFoc ? -1 : 1;
    return b.weight - a.weight;
  });

  const totalMinutesPerDay = Math.max(60, Math.round(dailyHours * 60));
  const safeWeek = Math.max(1, Math.floor(weekNumber));
  const weekDayShift = (safeWeek - 1) * 7;

  return Array.from({ length: 7 }, (_, dayIndex) => {
    const globalDayOffset = weekDayShift + dayIndex;
    const { label, dateStr } = formatRealPtDate(referenceDate, globalDayOffset);
    const dayId = `w${safeWeek}-day-${dayIndex + 1}`;

    const blocksCount =
      methodology === 'pomodoro_pro'
        ? Math.max(2, Math.min(4, Math.round(totalMinutesPerDay / 50)))
        : sortedSubjects.length > 2 && dailyHours >= 4
        ? 3
        : Math.min(2, sortedSubjects.length);

    const daySubjects = Array.from({ length: blocksCount }, (__, slotIdx) => {
      if (dayIndex === 0 && slotIdx === 0) return sortedSubjects[0];
      return sortedSubjects[(globalDayOffset * 2 + slotIdx) % sortedSubjects.length];
    }).filter(Boolean);

    const baseMinutes = Math.floor(totalMinutesPerDay / daySubjects.length);
    const remainder = totalMinutesPerDay - baseMinutes * daySubjects.length;

    const blocks = daySubjects.map((sub, sIdx) => {
      const durationMinutes = baseMinutes + (sIdx === 0 ? remainder : 0);
      const tIdx = (globalDayOffset + sIdx) % Math.max(1, sub.topics?.length || 1);
      const topTopic = sub.topics && sub.topics.length > 0 ? sub.topics[tIdx] : null;
      const topicName = topTopic ? topTopic.name : 'Tópicos Fundamentais da Disciplina';
      const isWeak = Boolean((weakSubject && sub.name.toLowerCase().includes(weakSubject.toLowerCase())) || isFocused(sub.name));

      const qMult = methodology === 'estudo_reverso' ? 18 : methodology === 'ebbinghaus_srs' ? 14 : 12;
      const questionsTarget = Math.max(10, Math.round((durationMinutes / 60) * qMult));

      let method: string;
      if (methodology === 'ebbinghaus_srs') {
        const tag = dayIndex % 3 === 0 ? '24h' : dayIndex % 3 === 1 ? '7 dias' : '15/30 dias';
        method = isWeak ? `Revisão Espaçada SM-2 (${tag}) + Blindagem Cognitiva` : `Ciclo Ebbinghaus (${tag}) + Flashcards & Lei Seca`;
      } else if (methodology === 'estudo_reverso') {
        method = isWeak ? `Bateria Reversa ${exam.banca || 'Banca'} + Blindagem Cognitiva` : `Engenharia Reversa: ${questionsTarget} Questões → Teoria Cirúrgica`;
      } else if (methodology === 'pomodoro_pro') {
        method = isWeak ? `Sprint Pomodoro 50/10 + Blindagem Cognitiva` : `Sprint Foco Profundo (${durationMinutes}min) + Questões ${exam.banca || 'Banca'}`;
      } else {
        method = isWeak ? `Ciclo Ponderado Peso ${sub.weight} + Blindagem Cognitiva` : `Resolução Ativa de Questões ${exam.banca || 'Banca'}`;
      }

      return {
        id: `b-${dayId}-${sIdx + 1}`,
        subjectId: sub.id,
        subjectName: sub.name,
        topicName: isWeak ? `🛡️ [Foco Blindagem] ${topicName}` : topicName,
        durationMinutes,
        method,
        status: 'pendente' as 'concluido' | 'pendente',
        questionsTarget,
        completedQuestions: 0,
      };
    });

    return { id: dayId, dayOfWeek: label, dateStr, blocks };
  });
};
