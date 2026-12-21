import { DiscursiveEvaluation } from './types';

const STOP_WORDS = new Set([
  'para', 'como', 'sobre', 'entre', 'pela', 'pelo', 'pelos', 'pelas', 'mais',
  'menos', 'muito', 'muita', 'quando', 'onde', 'qual', 'quais', 'cada', 'todo',
  'toda', 'todos', 'todas', 'esse', 'essa', 'este', 'esta', 'isso', 'isto',
  'com', 'sem', 'nos', 'nas', 'dos', 'das', 'uma', 'uns', 'umas', 'voce',
]);

function normText(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function detectOffTopicOrGarbageEssay(params: {
  essayText: string;
  promptTitle: string;
  motivatingText?: string;
  mandatoryTopics?: { id?: string; description?: string; maxPoints?: number }[];
  banca: string;
  totalLinesUsed: number;
}): DiscursiveEvaluation | null {
  const { essayText, promptTitle, motivatingText = '', mandatoryTopics = [], banca, totalLinesUsed } = params;
  const raw = (essayText || '').trim();
  const norm = normText(raw);
  const nonEmptyLines = raw.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const words = norm.split(/\s+/).filter((w) => w.length >= 2);
  const uniqueWords = new Set(words);

  const spamSignals = [
    'abrir o instagram', 'contas sugeridas', 'ver perfil', 'meta platforms',
    'cancele o recebimento', 'unsubscribe', 'enviada para', 'whatsapp',
    'tiktok', 'seguidores', 'http://', 'https://', 'www.',
  ];
  const hasSpam = spamSignals.some((s) => norm.includes(s));

  const promptCorpus = normText(
    `${promptTitle} ${motivatingText} ${mandatoryTopics.map((t) => t?.description || '').join(' ')}`
  );
  const promptKeywords = Array.from(
    new Set(promptCorpus.split(/[^a-z0-9]+/).filter((w) => w.length >= 5 && !STOP_WORDS.has(w)))
  );
  const matchedPromptKeywords = promptKeywords.filter((kw) => norm.includes(kw));

  const hasDissertativeMarkers =
    /\b(constitui|direito|lei|artigo|art\.|estado|administra|public|juridic|jurisprud|tribunal|stf|stj|norma|principio|sociedade|dever|poder|processo|crime|penal|civil|tribut|trabalh|portanto|ademais|outrossim|nesse sentido|conclui)\b/.test(
      norm
    );
  const avgWordsPerLine = nonEmptyLines.length > 0 ? words.length / nonEmptyLines.length : 0;

  let reason: string | null = null;
  if (hasSpam) {
    reason = 'Conteúdo externo copiado (rede social, e-mail ou links), não configurando redação dissertativa.';
  } else if (words.length < 25 || uniqueWords.size < 12) {
    reason = 'Extensão lexical insuficiente ou repetição de palavras sem desenvolvimento argumentativo.';
  } else if (nonEmptyLines.length >= 6 && avgWordsPerLine < 3.8 && !hasDissertativeMarkers) {
    reason = 'Fragmentos/lista solta sem construção de parágrafos dissertativos e sem vínculo com o tema.';
  } else if (matchedPromptKeywords.length === 0 && !hasDissertativeMarkers) {
    reason = `Fuga total ao tema proposto ("${promptTitle}"). Nenhum conceito ou argumento pertinente foi identificado.`;
  }

  if (!reason) return null;

  const sampleLine = (nonEmptyLines[0] || raw.slice(0, 80)).slice(0, 90);
  return {
    finalScore: 0.0,
    passed: false,
    cutOffScore: 60.0,
    criteriaGrades: [
      { name: 'Domínio do Conhecimento Específico (Tema & Quesitos)', description: `Aderência ao tema (${banca})`, score: 0, maxScore: 35, status: 'insuficiente', feedback: reason },
      { name: 'Estrutura Argumentativa & Coesão', description: 'Texto dissertativo em prosa contínua', score: 0, maxScore: 30, status: 'insuficiente', feedback: 'Ausência de parágrafos argumentativos vinculados ao comando da prova.' },
      { name: 'Linguagem Técnica & Vocabulário Jurídico', description: 'Adequação ao registro formal', score: 0, maxScore: 20, status: 'insuficiente', feedback: 'Vocabulário alheio ao domínio técnico exigido pela proposta.' },
      { name: 'Correção Gramatical & Ortográfica', description: 'Avaliação prejudicada por fuga total ao tema', score: 0, maxScore: 15, status: 'insuficiente', feedback: 'Nos editais oficiais, fuga total ao tema ou texto não dissertativo implica nota zero.' },
    ],
    grammaticalDiscounts: 0,
    totalLinesUsed: Math.max(1, totalLinesUsed),
    lineErrors: [
      {
        lineNumber: 1,
        originalText: sampleLine,
        suggestedCorrection: `Redigir texto dissertativo em prosa sobre "${promptTitle}".`,
        errorType: 'clareza',
        explanation: reason,
      },
    ],
    overallFeedback: `NOTA ZERO (ELIMINADO — FUGA AO TEMA / TEXTO NÃO DISSERTATIVO): ${reason}`,
    strengths: [],
    improvements: [
      `Escreva em parágrafos dissertativos respondendo diretamente ao tema: "${promptTitle}".`,
      'Desenvolva os quesitos obrigatórios listados na proposta com base legal.',
    ],
    improvedVersion: 'Redija um texto pertinente ao tema proposto para gerar a versão aprimorada da banca.',
    evaluatedAt: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
  };
}
