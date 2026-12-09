export type OralExamCareerId =
  | 'magistratura'
  | 'ministerio_publico'
  | 'defensoria'
  | 'delegado'
  | 'diplomacia'
  | 'cartorios';

export interface OralExamCareerTrack {
  id: OralExamCareerId;
  name: string;
  shortName: string;
  organs: string;
  bancaStyle: string;
  phaseNote: string;
  defaultDurationSeconds: number;
}

export interface OralExamPrompt {
  id: string;
  careerId: OralExamCareerId;
  discipline: string;
  examinerRole: string;
  difficulty: 'Plena' | 'Arguição Crítica';
  timeLimitSeconds: number;
  question: string;
  followUpPrompt: string;
  expectedKeywords: string[];
  legalBasis: string[];
  modelAnswer: string;
}

export interface OralCriterionGrade {
  name: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface OralExamEvaluation {
  finalScore: number;
  cutOffScore: number;
  passed: boolean;
  criteria: OralCriterionGrade[];
  matchedPoints: string[];
  missedPoints: string[];
  overallFeedback: string;
  oratoryTips: string[];
  modelAnswer: string;
  source: string;
  evaluatedAt: string;
}

export const ORAL_EXAM_CAREERS: OralExamCareerTrack[] = [
  {
    id: 'magistratura',
    name: 'Magistratura (Estadual e Federal)',
    shortName: 'Magistratura',
    organs: 'TJ • TRF • ENAM',
    bancaStyle: 'Comissão de Desembargadores / FGV',
    phaseNote: '4ª Etapa (Eliminatória e Classificatória — nota mínima 6,0)',
    defaultDurationSeconds: 180,
  },
  {
    id: 'ministerio_publico',
    name: 'Ministério Público (MPE e MPF)',
    shortName: 'Ministério Público',
    organs: 'MP-SP • MP-RJ • MPF',
    bancaStyle: 'Procuradores de Justiça / Comissão Própria',
    phaseNote: 'Fase Oral por Ponto Sorteado com 24h de antecedência',
    defaultDurationSeconds: 180,
  },
  {
    id: 'defensoria',
    name: 'Defensoria Pública (DPE e DPU)',
    shortName: 'Defensoria Pública',
    organs: 'DPE • DPU',
    bancaStyle: 'FCC • Cebraspe • Banca Institucional',
    phaseNote: 'Arguição sobre Direitos Humanos, Tutela Coletiva e Processo Penal',
    defaultDurationSeconds: 180,
  },
  {
    id: 'delegado',
    name: 'Delegado de Polícia (PF e Civil)',
    shortName: 'Delegado',
    organs: 'Polícia Federal • PC-SP • PC-DF',
    bancaStyle: 'Cebraspe • Vunesp • FGV',
    phaseNote: 'Prova Oral eliminatória com foco em Penal, Processo Penal e Constitucional',
    defaultDurationSeconds: 150,
  },
  {
    id: 'diplomacia',
    name: 'Diplomacia (CACD — Instituto Rio Branco)',
    shortName: 'Diplomacia (CACD)',
    organs: 'MRE • Instituto Rio Branco',
    bancaStyle: 'Cebraspe • Banca Diplomática',
    phaseNote: 'Sabatina técnica em Política Internacional, Direito Internacional e Economia',
    defaultDurationSeconds: 240,
  },
  {
    id: 'cartorios',
    name: 'Cartórios (Notas e Registros Públicos)',
    shortName: 'Cartórios',
    organs: 'Outorga TJ Estadual',
    bancaStyle: 'Vunesp • FGV • IESES',
    phaseNote: 'Arguição em Registros Públicos, Direito Civil, Notarial e Tributário',
    defaultDurationSeconds: 150,
  },
];

export const ORAL_EXAM_PROMPTS: OralExamPrompt[] = [
  {
    id: 'oral-mag-1',
    careerId: 'magistratura',
    discipline: 'Direito Constitucional & Controle de Constitucionalidade',
    examinerRole: 'Desembargador(a) Examinador(a)',
    difficulty: 'Arguição Crítica',
    timeLimitSeconds: 180,
    question:
      'Candidato(a), explique a diferença entre o estado de coisas inconstitucional e o diálogo institucional, indicando se o juiz de primeiro grau pode determinar políticas públicas estruturais com impacto orçamentário imediato à luz da jurisprudência do STF.',
    followUpPrompt:
      'E como compatibilizar essa intervenção judicial com o princípio da reserva do possível e a separação de poderes (Art. 2º da CF/88)?',
    expectedKeywords: [
      'estado de coisas inconstitucional',
      'adpf 347',
      'mínimo existencial',
      'reserva do possível',
      'separação de poderes',
      'processo estrutural',
    ],
    legalBasis: ['Art. 2º da CF/88', 'ADPF 347/STF', 'RE 592.581 (Tema 220/STF)'],
    modelAnswer:
      'O Estado de Coisas Inconstitucional (ECI), reconhecido pelo STF na ADPF 347, configura-se diante de violação massiva e sistêmica de direitos fundamentais decorrente de falha estrutural dos Poderes Públicos. Já o diálogo institucional busca soluções cooperativas entre Judiciário, Executivo e Legislativo via processos estruturais. Segundo o STF (Tema 220), o Judiciário pode impor medidas emergenciais para assegurar o mínimo existencial sem violar a separação de poderes, não podendo a reserva do possível ser invocada abstratamente sem prova objetiva de incapacidade financeira.',
  },
  {
    id: 'oral-mag-2',
    careerId: 'magistratura',
    discipline: 'Direito Processual Civil',
    examinerRole: 'Desembargador(a) Examinador(a)',
    difficulty: 'Plena',
    timeLimitSeconds: 180,
    question:
      'Doutor(a), qual a distinção entre distinguishing e overruling no sistema brasileiro de precedentes obrigatórios do CPC/2015, e qual deles pode ser aplicado pelo juiz singular diante de tese firmada em recurso repetitivo do STJ?',
    followUpPrompt:
      'O juiz de 1º grau precisa observar o dever de fundamentação analítica do art. 489, § 1º, VI, ao realizar o distinguishing?',
    expectedKeywords: [
      'distinguishing',
      'overruling',
      'art. 489',
      'art. 927',
      'ratio decidendi',
      'juiz singular',
    ],
    legalBasis: ['Art. 489, § 1º, VI do CPC', 'Art. 927 do CPC'],
    modelAnswer:
      'Distinguishing é a técnica de distinção pela qual se demonstra que o caso concreto possui peculiaridades fáticas relevantes que afastam a aplicação da ratio decidendi do precedente; pode e deve ser feito pelo juiz singular, com fundamentação analítica exigida pelo art. 489, § 1º, VI do CPC. Overruling é a superação total do entendimento consolidado, reservada ao próprio tribunal prolator do precedente (ou corte superior), em observância à segurança jurídica e isonomia (art. 927 do CPC).',
  },
  {
    id: 'oral-mp-1',
    careerId: 'ministerio_publico',
    discipline: 'Direito Processual Penal & Tutela Coletiva',
    examinerRole: 'Procurador(a) de Justiça',
    difficulty: 'Arguição Crítica',
    timeLimitSeconds: 180,
    question:
      'Candidato(a), o Ministério Público pode celebrar Acordo de Não Persecução Penal (ANPP) após o recebimento da denúncia em processos já em curso antes da entrada em vigor do Pacote Anticrime? Fundamente com o entendimento do STF.',
    followUpPrompt:
      'E caso o membro do MP recuse o oferecimento do ANPP, pode o magistrado oferecê-lo de ofício?',
    expectedKeywords: [
      'art. 28-a',
      'retroatividade',
      'trânsito em julgado',
      'hc 185.913',
      'sistema acusatório',
      'remessa',
    ],
    legalBasis: ['Art. 28-A do CPP', 'HC 185.913/STF', 'Art. 129, I da CF/88'],
    modelAnswer:
      'No julgamento do HC 185.913, o Plenário do STF firmou tese de que o ANPP (art. 28-A do CPP) tem natureza híbrida e pode retroagir para beneficiar réus em processos em andamento antes da Lei 13.964/2019, desde que não haja trânsito em julgado da condenação, cabendo ao MP avaliar o cabimento na primeira oportunidade. Quanto à recusa, pelo sistema acusatório (art. 129, I, CF/88), o juiz não pode ofertar ANPP de ofício, devendo o investigado requerer a remessa ao órgão superior do Ministério Público (art. 28-A, § 14, CPP).',
  },
  {
    id: 'oral-mp-2',
    careerId: 'ministerio_publico',
    discipline: 'Direito Administrativo & Improbidade',
    examinerRole: 'Procurador(a) de Justiça',
    difficulty: 'Plena',
    timeLimitSeconds: 180,
    question:
      'Com a reforma da Lei de Improbidade Administrativa (Lei 14.230/2021), persiste a modalidade culposa de improbidade? Como o STF modulou a retroatividade dessa alteração no Tema 1.199?',
    followUpPrompt:
      'E quanto aos novos prazos prescricionais da ação de improbidade, eles retroagem para ações já ajuizadas?',
    expectedKeywords: [
      'dolo específico',
      'tema 1.199',
      'lei 14.230',
      'trânsito em julgado',
      'prescrição',
      'irretroatividade',
    ],
    legalBasis: ['Lei 8.429/92 (redação Lei 14.230/21)', 'ARE 843.989 (Tema 1.199/STF)'],
    modelAnswer:
      'A Lei 14.230/2021 extinguiu a modalidade culposa de improbidade, exigindo dolo específico (vontade livre e consciente de alcançar o resultado ilícito). No Tema 1.199 (ARE 843.989), o STF definiu que a revogação da modalidade culposa aplica-se aos atos culposos sem trânsito em julgado, mas não desconstitui coisa julgada. Já o novo regime prescricional (geral de 8 anos e intercorrente de 4 anos) é irretroativo, contando-se a partir da publicação da Lei 14.230/2021.',
  },
  {
    id: 'oral-def-1',
    careerId: 'defensoria',
    discipline: 'Direitos Humanos & Processo Penal',
    examinerRole: 'Defensor(a) Público(a) Examinador(a)',
    difficulty: 'Arguição Crítica',
    timeLimitSeconds: 180,
    question:
      'Candidato(a), discorra sobre o controle de convencionalidade exercido na atuação defensiva e explique como o reconhecimento pessoal de suspeitos previsto no art. 226 do CPP foi reinterpretado pelo STJ.',
    followUpPrompt:
      'O descumprimento das formalidades do art. 226 do CPP gera nulidade relativa ou absoluta segundo a jurisprudência atual do STJ?',
    expectedKeywords: [
      'controle de convencionalidade',
      'art. 226',
      'nulidade',
      'reconhecimento fotográfico',
      'provas independentes',
      'pacto de san josé',
    ],
    legalBasis: ['Art. 226 do CPP', 'HC 598.886/STJ', 'Convenção Americana de Direitos Humanos'],
    modelAnswer:
      'O controle de convencionalidade permite à Defensoria invocar tratados de direitos humanos (como a Convenção Americana — Pacto de San José) com status supralegal para afastar normas ou práticas internas incompatíveis. Quanto ao art. 226 do CPP, o STJ (HC 598.886 e decisões posteriores da 3ª Seção) passou a entender que o procedimento é garantia mínima obrigatória, não mera recomendação: sua inobservância torna o reconhecimento nulo e inapto, por si só, para sustentar condenação, exigindo corroboração por outras provas independentes.',
  },
  {
    id: 'oral-def-2',
    careerId: 'defensoria',
    discipline: 'Princípios Institucionais da Defensoria Pública',
    examinerRole: 'Defensor(a) Público(a) Examinador(a)',
    difficulty: 'Plena',
    timeLimitSeconds: 180,
    question:
      'Explique a atuação da Defensoria Pública como custos vulnerabilis e diferencie esse instituto da atuação como amicus curiae ou representante processual tradicional.',
    followUpPrompt:
      'A intervenção como custos vulnerabilis exige procuração ou hipossuficiência financeira individual comprovada?',
    expectedKeywords: [
      'custos vulnerabilis',
      'vulnerabilidade',
      'art. 134',
      'lc 80',
      'amicus curiae',
      'interesse institucional',
    ],
    legalBasis: ['Art. 134 da CF/88', 'LC 80/1994', 'EDcl no REsp 1.712.163/STJ'],
    modelAnswer:
      'A intervenção como custos vulnerabilis (guardião dos vulneráveis), reconhecida pelo STJ e fundamentada no art. 134 da CF/88 e na LC 80/94, ocorre quando a Defensoria atua em nome próprio, por interesse institucional objetivo, para formar precedentes ou proteger grupos vulneráveis — mesmo que a parte já possua advogado particular. Difere do amicus curiae por atribuir legitimidade recursal plena e poderes instrutórios, não exigindo procuração individual.',
  },
  {
    id: 'oral-del-1',
    careerId: 'delegado',
    discipline: 'Direito Processual Penal & Investigação Criminal',
    examinerRole: 'Delegado(a) de Polícia Examinador(a)',
    difficulty: 'Arguição Crítica',
    timeLimitSeconds: 150,
    question:
      'Candidato(a), durante patrulhamento de rotina, policiais percebem nervosismo de um transeunte e realizam busca pessoal sem mandado, encontrando drogas, e em seguida ingressam no domicílio dele alegando flagrante de crime permanente. Analise a licitude dessas diligências segundo o STF e o STJ.',
    followUpPrompt:
      'O que configura "fundada suspeita" (art. 244, CPP) e "fundadas razões" (Tema 280/STF) para validar o ingresso domiciliar?',
    expectedKeywords: [
      'fundada suspeita',
      'art. 244',
      'tema 280',
      'inviolabilidade domiciliar',
      'nervosismo',
      'prova ilícita',
    ],
    legalBasis: ['Art. 5º, XI da CF/88', 'Art. 244 do CPP', 'RE 603.616 (Tema 280/STF)'],
    modelAnswer:
      'Tanto o STJ quanto o STF rejeitam o mero nervosismo ou intuição subjetiva como "fundada suspeita" para busca pessoal (art. 244, CPP), exigindo elementos objetivos e concretos prévios. Do mesmo modo, no ingresso domiciliar sem mandado (art. 5º, XI, CF/88 e Tema 280/STF), mesmo em crime permanente (tráfico), exigem-se fundadas razões prévias devidamente justificadas a posteriori; ausentes tais elementos, as provas colhidas são ilícitas por derivação (art. 157, CPP).',
  },
  {
    id: 'oral-del-2',
    careerId: 'delegado',
    discipline: 'Direito Penal & Prerrogativas da Autoridade Policial',
    examinerRole: 'Delegado(a) de Polícia Examinador(a)',
    difficulty: 'Plena',
    timeLimitSeconds: 150,
    question:
      'Pode o Delegado de Polícia aplicar o princípio da insignificância no momento da lavratura do auto de prisão em flagrante? Fundamente sua resposta com os requisitos objetivos fixados pelo STF.',
    followUpPrompt:
      'Quais são os 4 vetores da tipicidade material exigidos pelo STF para o reconhecimento da bagatela?',
    expectedKeywords: [
      'insignificância',
      'tipicidade material',
      'mínima ofensividade',
      'periculosidade social',
      'reprovabilidade',
      'inexpressividade',
    ],
    legalBasis: ['Lei 12.830/2013 (Art. 2º, § 6º)', 'Jurisprudência STF (4 vetores da bagatela)'],
    modelAnswer:
      'Na doutrina majoritária e na prática fundamentada pela Lei 12.830/2013, o Delegado realiza juízo técnico-jurídico de tipicidade, podendo deixar de ratificar o flagrante quando manifesta a atipicidade material pela insignificância (sem prejuízo de instauração de inquérito se houver dúvida ou remessa ao Judiciário/MP). Os 4 vetores do STF são: mínima ofensividade da conduta, nenhuma periculosidade social da ação, reduzidíssimo grau de reprovabilidade do comportamento e inexpressividade da lesão jurídica.',
  },
  {
    id: 'oral-dip-1',
    careerId: 'diplomacia',
    discipline: 'Política Internacional & Direito Internacional Público',
    examinerRole: 'Embaixador(a) Examinador(a)',
    difficulty: 'Arguição Crítica',
    timeLimitSeconds: 240,
    question:
      'Candidato(a), analise a posição histórica do Brasil quanto à reforma do Conselho de Segurança da ONU e explique como o princípio da solução pacífica de controvérsias (Art. 4º da CF/88) orienta a diplomacia brasileira em crises multilaterais recentes.',
    followUpPrompt:
      'Como o G4 e o conceito de "autonomia pela diversificação" se articulam nessa estratégia diplomática?',
    expectedKeywords: [
      'conselho de segurança',
      'art. 4º',
      'multilateralismo',
      'solução pacífica',
      'g4',
      'não intervenção',
    ],
    legalBasis: ['Art. 4º da CF/88', 'Carta das Nações Unidas (Cap. VI e VII)'],
    modelAnswer:
      'O Brasil defende historicamente a ampliação do Conselho de Segurança da ONU em membros permanentes e não permanentes, inclusive por meio da coalizão G4 (Brasil, Alemanha, Índia e Japão), para corrigir o déficit de representatividade do Sul Global. Orientada pelos princípios constitucionais do art. 4º da CF/88 — solução pacífica de controvérsias, não intervenção, autodeterminação dos povos e cooperação multilateral —, a diplomacia brasileira privilegia o diálogo e o fortalecimento das instituições multilaterais.',
  },
  {
    id: 'oral-dip-2',
    careerId: 'diplomacia',
    discipline: 'Direito Internacional & Comércio Exterior',
    examinerRole: 'Embaixador(a) Examinador(a)',
    difficulty: 'Plena',
    timeLimitSeconds: 240,
    question:
      'Diferencie o rito de incorporação ao ordenamento jurídico brasileiro de tratados comuns, tratados de direitos humanos aprovados pelo rito ordinário e tratados de direitos humanos aprovados pelo rito do art. 5º, § 3º, da Constituição.',
    followUpPrompt:
      'Um tratado internacional incorporado pode revogar norma constitucional originária?',
    expectedKeywords: [
      'art. 5º, § 3º',
      'emenda constitucional',
      'supralegal',
      'lei ordinária',
      'decreto presidencial',
      'cláusula pétrea',
    ],
    legalBasis: ['Art. 5º, § 3º da CF/88', 'Art. 49, I e Art. 84, VIII da CF/88', 'RE 466.343/STF'],
    modelAnswer:
      'Após assinatura pelo Presidente, aprovação pelo Congresso via Decreto Legislativo e promulgação por Decreto Presidencial: (1) tratados comuns ingressam com status de lei ordinária; (2) tratados de direitos humanos pelo rito comum têm status supralegal (acima das leis, abaixo da Constituição — RE 466.343/STF); (3) tratados de direitos humanos aprovados em cada Casa em dois turnos por 3/5 equivalem a Emendas Constitucionais (art. 5º, § 3º, CF/88), respeitadas sempre as cláusulas pétreas.',
  },
  {
    id: 'oral-car-1',
    careerId: 'cartorios',
    discipline: 'Registros Públicos & Direito Imobiliário',
    examinerRole: 'Desembargador(a) / Tabelião Examinador(a)',
    difficulty: 'Arguição Crítica',
    timeLimitSeconds: 150,
    question:
      'Candidato(a), explique o princípio da continuidade registral na Lei de Registros Públicos (Lei 6.015/73) e indique como ele se relaciona com o procedimento de usucapião extrajudicial perante o Oficial de Registro de Imóveis.',
    followUpPrompt:
      'A usucapião extrajudicial viola a continuidade registral ou configura modo originário de aquisição de propriedade?',
    expectedKeywords: [
      'continuidade',
      'lei 6.015',
      'art. 216-a',
      'modo originário',
      'ata notarial',
      'matrícula',
    ],
    legalBasis: ['Art. 195 e Art. 237 da Lei 6.015/73', 'Art. 216-A da Lei 6.015/73'],
    modelAnswer:
      'O princípio da continuidade (arts. 195 e 237 da Lei 6.015/73) impõe o encadeamento perfeito entre o titular inscrito na matrícula e o alienante do título apresentado. Contudo, a usucapião extrajudicial (art. 216-A da LRP, instruída com ata notarial, planta/memorial e certidões) constitui modo originário de aquisição da propriedade; por isso, dispensa a cadeia sucessória anterior sem ofender o sistema registral, abrindo-se nova matrícula ou registrando-se diretamente a aquisição originária.',
  },
  {
    id: 'oral-car-2',
    careerId: 'cartorios',
    discipline: 'Direito Notarial & Responsabilidade Civil',
    examinerRole: 'Desembargador(a) / Tabelião Examinador(a)',
    difficulty: 'Plena',
    timeLimitSeconds: 150,
    question:
      'Qual é a natureza da responsabilidade civil dos notários e registradores pelos danos causados a terceiros no exercício da delegação, e qual a responsabilidade do Estado segundo o STF (Tema 777)?',
    followUpPrompt:
      'A responsabilidade dos delegatários exige prova de culpa ou dolo, ou é objetiva?',
    expectedKeywords: [
      'tema 777',
      'responsabilidade objetiva',
      'estado',
      'direito de regresso',
      'lei 8.935',
      'dolo ou culpa',
    ],
    legalBasis: ['Art. 37, § 6º da CF/88', 'Art. 22 da Lei 8.935/94', 'RE 842.846 (Tema 777/STF)'],
    modelAnswer:
      'Segundo o STF no Tema 777 (RE 842.846), o Estado responde objetivamente pelos atos dos tabeliães e registradores oficiais que, no exercício de suas funções, causem dano a terceiros, assegurado o dever de regresso contra o responsável nos casos de dolo ou culpa. Já quanto à responsabilidade direta do delegatário perante o particular, o art. 22 da Lei 8.935/94 (alterado pela Lei 13.286/2016) estabelece responsabilidade subjetiva, dependente de demonstração de dolo ou culpa.',
  },
];

export function getPromptsByCareer(careerId: OralExamCareerId): OralExamPrompt[] {
  return ORAL_EXAM_PROMPTS.filter((p) => p.careerId === careerId);
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Avaliador determinístico de fallback para respostas orais/transcritas.
 * Garante feedback estruturado mesmo sem GEMINI_API_KEY ou queda momentânea da API.
 */
export function evaluateOralAnswerLocally(
  prompt: OralExamPrompt,
  transcript: string,
  durationSeconds = 60
): OralExamEvaluation {
  const cleanTranscript = transcript.trim();
  const normalized = normalizeText(cleanTranscript);
  const words = cleanTranscript ? cleanTranscript.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  const matchedPoints: string[] = [];
  const missedPoints: string[] = [];

  for (const kw of prompt.expectedKeywords) {
    const normKw = normalizeText(kw);
    if (normalized.includes(normKw)) {
      matchedPoints.push(kw);
    } else {
      missedPoints.push(kw);
    }
  }

  const keywordRatio =
    prompt.expectedKeywords.length > 0
      ? matchedPoints.length / prompt.expectedKeywords.length
      : 0;

  // 1. Domínio Jurídico & Técnico (0–35)
  const domainScore = Math.min(
    35,
    Math.round(keywordRatio * 30 + (wordCount >= 35 ? 5 : (wordCount / 35) * 5))
  );

  // 2. Fundamentação Legal & Jurisprudência (0–25)
  const legalHits = (
    normalized.match(/\b(art\.?|artigo|sumula|stf|stj|cf\/?88|constituicao|lei|tema|cpc|cpp|adpf|hc)\b/g) || []
  ).length;
  const legalScore = Math.min(25, Math.round(Math.min(1, legalHits / 3) * 17 + keywordRatio * 8));

  // 3. Clareza, Estrutura & Oratória (0–25)
  const hasConnectors = /\b(inicialmente|primeiramente|alem disso|portanto|contudo|todavia|conforme|segundo|por fim|em conclusao)\b/.test(
    normalized
  );
  const sentenceCount = cleanTranscript.split(/[.!?]+/).filter((s) => s.trim().length > 8).length;
  const structureBase = wordCount >= 40 ? 15 : Math.round((wordCount / 40) * 15);
  const oratoryScore = Math.min(
    25,
    structureBase + (hasConnectors ? 6 : 2) + (sentenceCount >= 2 ? 4 : 1)
  );

  // 4. Objetividade & Postura de Banca (0–15)
  const wpm = durationSeconds > 0 ? Math.round((wordCount / durationSeconds) * 60) : 110;
  const goodLength = wordCount >= 35 && wordCount <= 320;
  const postureScore = Math.min(
    15,
    (goodLength ? 11 : wordCount >= 20 ? 7 : 3) + (wpm >= 70 && wpm <= 170 ? 4 : 2)
  );

  const finalScore = Math.min(100, Math.max(0, domainScore + legalScore + oratoryScore + postureScore));
  const cutOffScore = 60;
  const passed = finalScore >= cutOffScore;

  const oratoryTips: string[] = [];
  if (missedPoints.length > 0) {
    oratoryTips.push(
      `Inclua explicitamente os institutos-chave cobrados pela banca: ${missedPoints.slice(0, 3).join(', ')}.`
    );
  }
  if (legalHits < 2) {
    oratoryTips.push(
      `Cite diplomas e precedentes durante a fala (ex.: ${prompt.legalBasis.slice(0, 2).join(' e ')}).`
    );
  }
  if (!hasConnectors) {
    oratoryTips.push(
      'Use conectivos de estruturação oral ("Inicialmente...", "Quanto ao segundo ponto...", "Concluo que...") para transmitir segurança à banca.'
    );
  }
  if (wordCount < 35) {
    oratoryTips.push('Desenvolva a fundamentação em 3 blocos: conceito, base legal/jurisprudencial e conclusão direta.');
  }
  if (oratoryTips.length === 0) {
    oratoryTips.push('Excelente domínio técnico e postura de arguição. Mantenha o ritmo pausado e cite a conclusão de forma assertiva.');
  }

  return {
    finalScore,
    cutOffScore,
    passed,
    criteria: [
      {
        name: 'Domínio Jurídico & Técnico',
        score: domainScore,
        maxScore: 35,
        feedback:
          matchedPoints.length > 0
            ? `Abordou ${matchedPoints.length} de ${prompt.expectedKeywords.length} pontos esperados pela banca.`
            : 'Faltou mencionar os institutos centrais exigidos no espelho oral.',
      },
      {
        name: 'Fundamentação Legal & Jurisprudência',
        score: legalScore,
        maxScore: 25,
        feedback:
          legalHits >= 2
            ? 'Boa ancoragem normativa e jurisprudencial durante a sustentação.'
            : `Reforce a citação expressa de ${prompt.legalBasis.join(', ')}.`,
      },
      {
        name: 'Clareza, Estrutura & Oratória',
        score: oratoryScore,
        maxScore: 25,
        feedback: hasConnectors
          ? 'Fala organizada com progressão lógica clara.'
          : 'Estruture a resposta em introdução, fundamentação e conclusão objetiva.',
      },
      {
        name: 'Objetividade & Postura de Banca',
        score: postureScore,
        maxScore: 15,
        feedback: goodLength
          ? `Extensão adequada (${wordCount} palavras) para o tempo regulamentar de arguição.`
          : `Resposta com ${wordCount} palavras; calibre o detalhamento para 60–220 palavras objetivas.`,
      },
    ],
    matchedPoints,
    missedPoints,
    overallFeedback: passed
      ? `Desempenho acima da nota de corte (${finalScore}/100). Você demonstrou segurança técnica nos pontos principais da arguição de ${prompt.discipline}.`
      : `Nota ${finalScore}/100 (abaixo do corte de 60). Revise os pontos faltantes no espelho da banca e repita a sustentação em voz alta.`,
    oratoryTips,
    modelAnswer: prompt.modelAnswer,
    source: 'argus-oral-rubric-local',
    evaluatedAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  };
}
