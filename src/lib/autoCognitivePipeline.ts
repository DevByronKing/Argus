import {
  ErrorType,
  ExamNotice,
  Flashcard,
  MistakeEntry,
  Question,
  StudentProfile,
} from './types';

export const DIAGNOSTIC_TASTING_LIMIT = 7;
export const DIAGNOSTIC_TASTING_STORAGE_KEY = 'argus_diagnostic_tasting_v1';

export type SupportedBanca =
  | 'Cebraspe'
  | 'FGV'
  | 'FCC'
  | 'Vunesp'
  | 'Cesgranrio'
  | 'IBFC'
  | 'Instituto AOCP'
  | 'Quadrix';

export interface TastingAttemptRecord {
  questionId: string;
  banca: string;
  subjectName: string;
  topicName: string;
  isCorrect: boolean;
  confidence: 'alta' | 'media' | 'chute';
  errorType: ErrorType;
  autoCreatedMistake: boolean;
  autoCreatedFlashcard: boolean;
}

export interface PersistedTastingSession {
  lockedBanca: SupportedBanca;
  records: TastingAttemptRecord[];
  completedAt?: string;
}

export interface AutomatedAttemptOutcome {
  isCorrect: boolean;
  isFragileGuess: boolean;
  errorType: ErrorType;
  diagnosisTitle: string;
  cognitiveSummary: string;
  bancaTrapAnalysis: string;
  actionableAdvice: string;
  reviewIntervalDays: number;
  autoMistake: MistakeEntry | null;
  autoFlashcard: Flashcard | null;
}

export interface DiagnosticBlindspotSummary {
  banca: string;
  totalAnswered: number;
  correctCount: number;
  wrongCount: number;
  accuracyPercent: number;
  highConvictionTraps: number;
  luckyGuesses: number;
  rushedOrTheoreticalErrors: number;
  vulnerableTopics: string[];
  autoMistakesReady: number;
  autoFlashcardsReady: number;
}

export const SUPPORTED_BANCAS: SupportedBanca[] = [
  'Cebraspe',
  'FGV',
  'FCC',
  'Vunesp',
  'Cesgranrio',
  'IBFC',
  'Instituto AOCP',
  'Quadrix',
];

function addDaysIso(days: number, nowMs = Date.now()): string {
  return new Date(nowMs + days * 86_400_000).toISOString().split('T')[0];
}

/**
 * Resolve de forma determinística a banca-alvo escolhida pelo aluno na Anamnese ou no edital selecionado.
 */
export function resolveTargetBanca(
  studentProfile?: Partial<StudentProfile> | null,
  selectedExam?: Pick<ExamNotice, 'banca' | 'title' | 'institution'> | null
): SupportedBanca {
  const directCandidates = [
    studentProfile?.targetBanca,
    selectedExam?.banca,
  ].filter(Boolean) as string[];

  for (const raw of directCandidates) {
    const normalized = raw.trim().toLowerCase();
    const match = SUPPORTED_BANCAS.find((b) => b.toLowerCase() === normalized);
    if (match) return match;
    if (normalized.includes('aocp')) return 'Instituto AOCP';
    if (normalized.includes('ibfc')) return 'IBFC';
    if (normalized.includes('quadrix')) return 'Quadrix';
  }

  const textContext = [
    studentProfile?.targetExamTitle || '',
    selectedExam?.title || '',
    selectedExam?.institution || '',
  ]
    .join(' ')
    .toLowerCase();

  if (
    textContext.includes('fgv') ||
    textContext.includes('oab') ||
    textContext.includes('ordem') ||
    textContext.includes('receita') ||
    textContext.includes('senado') ||
    textContext.includes('câmara') ||
    textContext.includes('camara') ||
    textContext.includes('mpu') ||
    textContext.includes('pc-pa') ||
    textContext.includes('sefaz-sp')
  ) {
    return 'FGV';
  }
  if (
    textContext.includes('fcc') ||
    textContext.includes('trt') ||
    textContext.includes('trf') ||
    textContext.includes('sefaz')
  ) {
    return 'FCC';
  }
  if (
    textContext.includes('vunesp') ||
    textContext.includes('tj-sp') ||
    textContext.includes('tjsp') ||
    textContext.includes('pc-sp') ||
    textContext.includes('pm-sp')
  ) {
    return 'Vunesp';
  }
  if (
    textContext.includes('cesgranrio') ||
    textContext.includes('caixa') ||
    textContext.includes('banco do brasil') ||
    textContext.includes('petrobras') ||
    textContext.includes('cnu')
  ) {
    return 'Cesgranrio';
  }
  if (
    textContext.includes('ibfc') ||
    textContext.includes('ebserh') ||
    textContext.includes('correios') ||
    textContext.includes('tj-pe') ||
    textContext.includes('pc-ba')
  ) {
    return 'IBFC';
  }
  if (
    textContext.includes('aocp') ||
    textContext.includes('pc-go') ||
    textContext.includes('pm-df') ||
    textContext.includes('polícia penal') ||
    textContext.includes('policia penal')
  ) {
    return 'Instituto AOCP';
  }
  if (
    textContext.includes('quadrix') ||
    textContext.includes('conselho') ||
    textContext.includes('crm') ||
    textContext.includes('crea') ||
    textContext.includes('coren') ||
    textContext.includes('sedf')
  ) {
    return 'Quadrix';
  }

  return 'Cebraspe';
}

/**
 * Seleciona a bateria diagnóstica personalizada 100% travada na banca da Anamnese,
 * priorizando o Calcanhar de Aquiles (`weakSubject`) logo nas primeiras questões.
 */
export function selectPersonalizedDiagnosticBattery(
  allQuestions: Question[],
  studentProfile?: Partial<StudentProfile> | null,
  selectedExam?: Pick<ExamNotice, 'banca' | 'title' | 'institution'> | null,
  lockedBancaOverride?: SupportedBanca,
  limit = DIAGNOSTIC_TASTING_LIMIT
): { banca: SupportedBanca; battery: Question[] } {
  const banca = lockedBancaOverride || resolveTargetBanca(studentProfile, selectedExam);
  const weakSubject = (studentProfile?.weakSubject || '').trim().toLowerCase();

  const bancaPool = allQuestions.filter(
    (q) => q.banca.trim().toLowerCase() === banca.toLowerCase()
  );
  const sourcePool = bancaPool.length > 0 ? bancaPool : allQuestions;

  const uniqueById = Array.from(new Map(sourcePool.map((q) => [q.id, q])).values());

  if (!weakSubject) {
    return { banca, battery: uniqueById.slice(0, limit) };
  }

  const weakKeyword = weakSubject
    .replace(/fgv|cebraspe|rlm|\(|\)/gi, '')
    .split(/[\/,&]/)[0]
    .trim();

  const prioritized: Question[] = [];
  const remaining: Question[] = [];

  for (const q of uniqueById) {
    const subLower = q.subjectName.toLowerCase();
    const topLower = q.topicName.toLowerCase();
    if (
      weakKeyword.length >= 3 &&
      (subLower.includes(weakKeyword) || weakSubject.includes(subLower) || topLower.includes(weakKeyword))
    ) {
      prioritized.push(q);
    } else {
      remaining.push(q);
    }
  }

  return {
    banca,
    battery: [...prioritized, ...remaining].slice(0, limit),
  };
}

/**
 * Motor 100% automático (Zero Clique Manual):
 * Cruza resposta + grau de convicção (`alta` | `media` | `chute`) e gera automaticamente:
 * - Entrada completa no Modo Revanche (`MistakesNotebook`) em todo erro;
 * - Cartão SM-2 (`SRSFlashcardPlayer`) em todo erro OU acerto por palpite/chute.
 */
export function evaluateAttemptAutomation(
  question: Question,
  selectedOptionId: string,
  confidence: 'alta' | 'media' | 'chute',
  nowMs = Date.now()
): AutomatedAttemptOutcome {
  const selectedOpt = question.options.find((o) => o.id === selectedOptionId);
  const correctOpt = question.options.find((o) => o.isCorrect);
  const isCorrect = Boolean(selectedOpt?.isCorrect);
  const isFragileGuess = isCorrect && confidence === 'chute';

  let errorType: ErrorType = 'pegadinha_banca';
  let diagnosisTitle = 'Acerto Consolidado • Domínio Confirmado';
  let cognitiveSummary = `Você neutralizou o distrator da banca ${question.banca} com leitura técnica precisa em ${question.topicName}.`;
  let reviewIntervalDays = 4;

  const distractorText = (selectedOpt?.distractorReason || '').toLowerCase();
  const trapText =
    selectedOpt?.distractorReason ||
    question.cognitiveAnalysis?.commonTrap ||
    `A banca ${question.banca} alterou sutilmente um termo-chave ou exceção legal.`;

  if (!isCorrect) {
    if (distractorText.includes('desatualiza') || distractorText.includes('revogad') || distractorText.includes('conceito')) {
      errorType = 'lacuna_teorica';
      diagnosisTitle = `Lacuna Teórica Detectada • ${question.topicName}`;
      cognitiveSummary = `A alternativa assinalada explora atualização legislativa ou distinção conceitual cobrada pela banca ${question.banca}.`;
      reviewIntervalDays = 1;
    } else if (confidence === 'alta') {
      errorType = 'pegadinha_banca';
      diagnosisTitle = `Armadilha de Alta Convicção (${question.banca})`;
      cognitiveSummary = `Você respondeu com convicção alta, mas caiu na inversão semântica arquitetada pelo examinador da banca ${question.banca}.`;
      reviewIntervalDays = 1;
    } else if (confidence === 'chute') {
      errorType = 'curva_esquecimento';
      diagnosisTitle = `Ponto Cego / Decaimento de Memória`;
      cognitiveSummary = `Palpite sem base ativa neste tema. Agendamos revisão imediata antes que essa lacuna custe pontos na prova.`;
      reviewIntervalDays = 1;
    } else {
      errorType = 'leitura_apressada';
      diagnosisTitle = `Distrator por Dúvida Parcial / Leitura`;
      cognitiveSummary = `Você ficou entre alternativas próximas e um detalhe restritivo do enunciado definiu o gabarito.`;
      reviewIntervalDays = 2;
    }
  } else if (isFragileGuess) {
    errorType = 'curva_esquecimento';
    diagnosisTitle = `Acerto Frágil (Palpite Detectado) • Blindagem Ativada`;
    cognitiveSummary = `Você acertou no palpite, mas sorte não se repete no dia da prova. Criamos automaticamente um Flashcard SM-2 para consolidar a regra.`;
    reviewIntervalDays = 2;
  }

  const lawRef =
    question.codeCitation ||
    (question.lawArticles && question.lawArticles.length > 0
      ? question.lawArticles.join(', ')
      : 'Dispositivo legal do edital');

  const actionableAdvice = !isCorrect
    ? `Blindagem automática concluída: questão enviada ao Modo Revanche + Flashcard SM-2 agendado para ${
        reviewIntervalDays === 1 ? 'amanhã (24h)' : `${reviewIntervalDays} dias`
      }.`
    : isFragileGuess
    ? 'Blindagem preventiva concluída: como foi palpite, geramos 1 Flashcard SM-2 automático para revisão em 48h.'
    : 'Domínio validado. Siga para a próxima questão mantendo atenção aos termos restritivos.';

  const autoMistake: MistakeEntry | null = !isCorrect
    ? {
        id: `mistake-${question.id}-${nowMs}`,
        question,
        attemptDate: new Date(nowMs).toISOString().split('T')[0],
        userSelectedOptionId: selectedOptionId,
        errorType,
        confidenceLevel: confidence,
        feedback: cognitiveSummary,
        actionableAdvice: trapText,
        userPersonalNote: '',
        isOvercome: false,
        revancheAttemptsCount: 0,
      }
    : null;

  const shouldCreateFlashcard = !isCorrect || isFragileGuess;
  const autoFlashcard: Flashcard | null = shouldCreateFlashcard
    ? {
        id: `fc-auto-${question.id}-${nowMs}`,
        subjectName: question.subjectName,
        topicName: question.topicName,
        front: `[${question.banca} • ${question.subjectName}]\n${question.statement.slice(0, 220)}${
          question.statement.length > 220 ? '...' : ''
        }`,
        back: `Gabarito Oficial: ${correctOpt?.text || 'Consulte fundamentação'}\n\n⚠️ Pegadinha da Banca: ${trapText}\n\n📜 Base Legal: ${lawRef}`,
        errorOriginQuestionId: question.id,
        nextReviewDate: addDaysIso(reviewIntervalDays, nowMs),
        intervalDays: reviewIntervalDays,
        repetitions: 0,
        easeFactor: !isCorrect && confidence === 'alta' ? 2.3 : 2.5,
      }
    : null;

  return {
    isCorrect,
    isFragileGuess,
    errorType,
    diagnosisTitle,
    cognitiveSummary,
    bancaTrapAnalysis: trapText,
    actionableAdvice,
    reviewIntervalDays,
    autoMistake,
    autoFlashcard,
  };
}

/**
 * Consolida os resultados da degustação diagnóstica para exibir o
 * "Raio-X dos Seus Pontos Cegos na [Banca]" antes do desbloqueio de assinatura.
 */
export function summarizeDiagnosticBlindspots(
  records: TastingAttemptRecord[],
  banca: string
): DiagnosticBlindspotSummary {
  const totalAnswered = records.length;
  const correctCount = records.filter((r) => r.isCorrect).length;
  const wrongCount = totalAnswered - correctCount;
  const accuracyPercent = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

  const highConvictionTraps = records.filter(
    (r) => !r.isCorrect && r.confidence === 'alta'
  ).length;
  const luckyGuesses = records.filter((r) => r.isCorrect && r.confidence === 'chute').length;
  const rushedOrTheoreticalErrors = records.filter(
    (r) => !r.isCorrect && r.confidence !== 'alta'
  ).length;

  const vulnerableTopics = Array.from(
    new Set(
      records
        .filter((r) => !r.isCorrect || r.confidence === 'chute')
        .map((r) => `${r.subjectName}: ${r.topicName}`)
    )
  ).slice(0, 4);

  const autoMistakesReady = records.filter((r) => r.autoCreatedMistake).length;
  const autoFlashcardsReady = records.filter((r) => r.autoCreatedFlashcard).length;

  return {
    banca,
    totalAnswered,
    correctCount,
    wrongCount,
    accuracyPercent,
    highConvictionTraps,
    luckyGuesses,
    rushedOrTheoreticalErrors,
    vulnerableTopics,
    autoMistakesReady,
    autoFlashcardsReady,
  };
}
