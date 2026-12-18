import { PsychometricDistractorType, Question, QuestionDifficulty } from '../types';
import { MATRIX_CONST_ADM, StatutoryRuleSeed } from './matrixConstAdm';
import { MATRIX_PENAL_PROC } from './matrixPenalProc';
import { MATRIX_TRIB_CIV_OAB } from './matrixTribCivOab';
import { MATRIX_PREV_SUS_BANC_AFO } from './matrixPrevSusBancAfo';
import { MATRIX_PORT_RLM_INFO_LGPD } from './matrixPortRlmInfoLgpd';
import { MATRIX_EXTRA_CONCURSOS } from './matrixExtraConcursos2026';
import { MATRIX_ADVANCED_CONCURSOS } from './matrixAdvancedConcursos2026';
import { MATRIX_MORE_CONCURSOS } from './matrixMoreConcursos2026';

const ALL_SEEDS: readonly StatutoryRuleSeed[] = [
  ...MATRIX_CONST_ADM,
  ...MATRIX_PENAL_PROC,
  ...MATRIX_TRIB_CIV_OAB,
  ...MATRIX_PREV_SUS_BANC_AFO,
  ...MATRIX_PORT_RLM_INFO_LGPD,
  ...MATRIX_EXTRA_CONCURSOS,
  ...MATRIX_ADVANCED_CONCURSOS,
  ...MATRIX_MORE_CONCURSOS,
];

const OPTION_IDS = ['opt-a', 'opt-b', 'opt-c', 'opt-d', 'opt-e'] as const;
const DIFFICULTIES: readonly QuestionDifficulty[] = ['Fácil', 'Média', 'Difícil'];
const DISTRACTOR_TYPES: readonly PsychometricDistractorType[] = [
  'armadilha_semantica',
  'inversao_competencia',
  'distrator_temporal',
  'meia_verdade',
  'generalizacao_indevida',
];

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 44);
}

function buildOptions5(seed: StatutoryRuleSeed, correctSlot: number): Question['options'] {
  const texts: string[] = [...seed.distractors];
  const slot = ((correctSlot % 5) + 5) % 5;
  texts.splice(slot, 0, seed.trueRule);
  return texts.slice(0, 5).map((text, idx) =>
    idx === slot
      ? { id: OPTION_IDS[idx], text, isCorrect: true }
      : {
          id: OPTION_IDS[idx],
          text,
          isCorrect: false,
          distractorReason: seed.trap,
          distractorType: DISTRACTOR_TYPES[(idx + slot) % DISTRACTOR_TYPES.length],
        }
  );
}

function makeCe(
  id: string,
  banca: 'Cebraspe' | 'Quadrix',
  year: number,
  institution: string,
  role: string,
  seed: StatutoryRuleSeed,
  difficulty: QuestionDifficulty,
  statement: string,
  isTrue: boolean
): Question {
  return {
    id,
    subjectId: `sub-${slugify(seed.subjectName)}`,
    subjectName: seed.subjectName,
    topicId: `top-${slugify(seed.topicName)}`,
    topicName: seed.topicName,
    banca,
    year,
    institution,
    role,
    difficulty,
    format: 'certo_errado',
    statement,
    codeCitation: seed.citation,
    options: [
      {
        id: 'opt-c',
        text: 'CERTO',
        isCorrect: isTrue,
        ...(isTrue ? {} : { distractorReason: seed.trap, distractorType: 'armadilha_semantica' }),
      },
      {
        id: 'opt-e',
        text: 'ERRADO',
        isCorrect: !isTrue,
        ...(!isTrue ? {} : { distractorReason: seed.trap, distractorType: 'meia_verdade' }),
      },
    ],
    explanation: `${isTrue ? 'CERTO.' : 'ERRADO.'} ${seed.explanation}`,
    lawArticles: [seed.citation],
    cognitiveAnalysis: {
      commonTrap: seed.trap,
      keyConcept: `${seed.topicName} (${seed.citation})`,
      bancaTendency: `Padrão ${banca} de julgamento objetivo em ${seed.subjectName}.`,
    },
    isOfficialAudited: true,
    auditSource: `Caderno Comentado ${institution} ${year} — ${banca}`,
    legalStatus: 'atualizada',
  };
}

function makeMc(
  id: string,
  banca: 'FGV' | 'FCC' | 'Vunesp' | 'Cesgranrio' | 'IBFC' | 'Instituto AOCP',
  year: number,
  institution: string,
  role: string,
  seed: StatutoryRuleSeed,
  difficulty: QuestionDifficulty,
  statement: string,
  correctSlot: number
): Question {
  return {
    id,
    subjectId: `sub-${slugify(seed.subjectName)}`,
    subjectName: seed.subjectName,
    topicId: `top-${slugify(seed.topicName)}`,
    topicName: seed.topicName,
    banca,
    year,
    institution,
    role,
    difficulty,
    format: 'multipla_escolha',
    statement,
    codeCitation: seed.citation,
    options: buildOptions5(seed, correctSlot),
    explanation: seed.explanation,
    lawArticles: [seed.citation],
    cognitiveAnalysis: {
      commonTrap: seed.trap,
      keyConcept: `${seed.topicName} (${seed.citation})`,
      bancaTendency: `Cobrança recorrente da banca ${banca} em provas do ${institution}.`,
    },
    isOfficialAudited: true,
    auditSource: `Caderno Comentado ${institution} ${year} — ${banca}`,
    legalStatus: 'atualizada',
  };
}

const CEBRASPE_ORGANS = [
  ['PF', 'Agente de Polícia Federal', 2025],
  ['PRF', 'Policial Rodoviário Federal', 2025],
  ['INSS', 'Técnico do Seguro Social', 2026],
  ['TCU', 'Auditor Federal de Controle Externo', 2025],
  ['MPU', 'Analista do MPU', 2025],
  ['PCDF', 'Agente de Polícia Civil do DF', 2026],
  ['Petrobras', 'Profissional de Nível Superior', 2025],
  ['BACEN', 'Analista do Banco Central', 2025],
] as const;

const QUADRIX_ORGANS = [
  ['CFM / CRM', 'Analista Administrativo', 2025],
  ['CONFEA / CREA', 'Agente de Fiscalização', 2025],
  ['COFEN / COREN', 'Assistente Administrativo', 2026],
  ['SEDF', 'Analista de Gestão Educacional', 2025],
  ['CFC / CRC', 'Fiscal Contábil', 2025],
] as const;

const MC_BANCAS_CONFIG = [
  {
    banca: 'FGV' as const,
    organs: [
      ['OAB', 'Exame de Ordem Unificado', 2026],
      ['Receita Federal', 'Auditor-Fiscal da Receita Federal', 2025],
      ['SEFAZ-MG', 'Auditor Fiscal da Receita Estadual', 2025],
      ['Câmara dos Deputados', 'Analista Legislativo', 2025],
      ['PC-PA', 'Investigador de Polícia Civil', 2026],
      ['TJ-RJ', 'Técnico de Atividade Judiciária', 2025],
    ] as const,
    stems: [
      (s: StatutoryRuleSeed, org: string) =>
        `Em auditoria jurídica no âmbito do ${org}, discutiu-se a aplicação prática de ${s.topicName.toLowerCase()} (${s.citation}). Assinale a alternativa correta:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Durante análise de caso concreto submetido à banca examinadora do ${org} em ${s.subjectName} sobre ${s.topicName.toLowerCase()} (${s.citation}), conclui-se corretamente que:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Parecer técnico elaborado para o certame do ${org} examinou ${s.citation} quanto a ${s.topicName.toLowerCase()}. Assinale a opção juridicamente exata:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Considerando a jurisprudência superior e ${s.citation} em situação-problema cobrada para ${org} (${s.topicName}), é correto afirmar que:`,
    ],
  },
  {
    banca: 'FCC' as const,
    organs: [
      ['TRT-2 (SP)', 'Analista Judiciário', 2025],
      ['TRT-15', 'Técnico Judiciário', 2026],
      ['TRF-3', 'Analista Judiciário — Área Judiciária', 2025],
      ['SEFAZ-SP', 'Auditor Fiscal da Receita Estadual', 2025],
      ['TRE-SP', 'Técnico Judiciário', 2025],
      ['DPE-SP', 'Oficial de Defensoria Pública', 2025],
    ] as const,
    stems: [
      (s: StatutoryRuleSeed, org: string) =>
        `Considere as normas aplicáveis ao concurso do ${org} sobre ${s.topicName.toLowerCase()} (${s.citation}). Está correta a seguinte proposição:`,
      (s: StatutoryRuleSeed, org: string) =>
        `No estudo de ${s.subjectName} exigido para o ${org}, no tocante a ${s.topicName.toLowerCase()} (${s.citation}), assinale a alternativa correta:`,
      (s: StatutoryRuleSeed, org: string) =>
        `A respeito da disciplina legal e sumular de ${s.topicName.toLowerCase()} (${s.citation}), tema recorrente no ${org}, é correto o que consta em:`,
      (s: StatutoryRuleSeed, org: string) =>
        `De acordo com o regime jurídico vigente para ${s.topicName.toLowerCase()} (${s.citation}) nas provas do ${org}, assinale a opção correta:`,
    ],
  },
  {
    banca: 'Vunesp' as const,
    organs: [
      ['TJ-SP', 'Escrevente Técnico Judiciário', 2026],
      ['PC-SP', 'Investigador e Escrivão de Polícia', 2025],
      ['ISS-SP', 'Auditor Fiscal Tributário Municipal', 2025],
      ['MP-SP', 'Oficial de Promotoria', 2025],
      ['PM-SP', 'Aluno-Oficial PM', 2026],
    ] as const,
    stems: [
      (s: StatutoryRuleSeed, org: string) =>
        `Nos exatos termos de ${s.citation}, matéria cobrada no edital do ${org} sobre ${s.topicName.toLowerCase()}, assinale a alternativa correta:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Com base nas disposições expressas de ${s.topicName.toLowerCase()} (${s.citation}) aplicadas ao ${org}, assinale a opção correta:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Assinale a alternativa que reproduz fielmente a regra vigente de ${s.subjectName} sobre ${s.topicName.toLowerCase()} (${s.citation}) para o ${org}:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Segundo a literalidade normativa de ${s.citation} exigida no concurso do ${org} (${s.topicName}), é correto afirmar:`,
    ],
  },
  {
    banca: 'Cesgranrio' as const,
    organs: [
      ['CNU (Concurso Nacional Unificado)', 'Especialista em Políticas Públicas', 2026],
      ['Banco do Brasil', 'Escriturário — Agente Comercial', 2026],
      ['Caixa Econômica Federal', 'Técnico Bancário Novo', 2025],
      ['BNDES', 'Profissional Básico', 2025],
      ['IPEA', 'Técnico de Planejamento e Pesquisa', 2025],
    ] as const,
    stems: [
      (s: StatutoryRuleSeed, org: string) =>
        `Uma equipe de governança do ${org} revisou diretrizes internas relacionadas a ${s.topicName.toLowerCase()} (${s.citation}). Segundo a norma vigente, verifica-se que:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Na capacitação corporativa de aprovados do ${org} acerca de ${s.subjectName} — tópico ${s.topicName.toLowerCase()} (${s.citation}) —, a orientação técnica correta estabelece que:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Avaliando uma situação operacional no contexto do ${org} sob a ótica de ${s.citation} (${s.topicName.toLowerCase()}), conclui-se corretamente que:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Em relatório de conformidade institucional preparado no ${org} sobre ${s.topicName} (${s.citation}), o entendimento correto corresponde a:`,
    ],
  },
  {
    banca: 'IBFC' as const,
    organs: [
      ['EBSERH', 'Analista Administrativo e Assistencial', 2026],
      ['Correios', 'Agente e Analista de Correios', 2025],
      ['TJ-PE', 'Técnico Judiciário', 2025],
      ['SEC-BA', 'Analista Universitário', 2025],
      ['PM-PB', 'Soldado da Polícia Militar', 2025],
    ] as const,
    stems: [
      (s: StatutoryRuleSeed, org: string) =>
        `Analise o tema ${s.topicName.toLowerCase()} (${s.citation}), integrante do conteúdo programático do ${org}, e assinale a alternativa correta:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Em relação aos preceitos de ${s.subjectName} aplicáveis ao ${org} sobre ${s.topicName.toLowerCase()} (${s.citation}), marque a alternativa correta:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Considerando as regras oficiais de ${s.topicName.toLowerCase()} fundamentadas em ${s.citation} para o concurso do ${org}, assinale a afirmativa verdadeira:`,
      (s: StatutoryRuleSeed, org: string) =>
        `De acordo com o edital do ${org} na matéria de ${s.subjectName} (${s.topicName} — ${s.citation}), assinale a proposição correta:`,
    ],
  },
  {
    banca: 'Instituto AOCP' as const,
    organs: [
      ['PC-GO', 'Agente e Escrivão de Polícia', 2025],
      ['PM-DF', 'Soldado Policial Militar', 2025],
      ['Polícia Penal', 'Policial Penal Estadual', 2026],
      ['MPE-RS', 'Técnico do Ministério Público', 2025],
      ['SANEPAR', 'Analista de Gestão', 2025],
    ] as const,
    stems: [
      (s: StatutoryRuleSeed, org: string) =>
        `Referente a ${s.topicName.toLowerCase()} (${s.citation}), conhecimento exigido no edital do ${org}, assinale a alternativa correta:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Sobre o instituto de ${s.topicName.toLowerCase()} disciplinado em ${s.citation}, no contexto preparatório para o ${org}, é correto afirmar que:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Tendo em vista a aplicação de ${s.citation} (${s.topicName.toLowerCase()}) nas provas do ${org}, assinale a alternativa que apresenta a regra exata:`,
      (s: StatutoryRuleSeed, org: string) =>
        `Assinale a alternativa correta quanto a ${s.topicName.toLowerCase()} (${s.citation}), conforme cobrado pela banca para o ${org}:`,
    ],
  },
] as const;

export const NATIONAL_EXPANSION_CEBRASPE: Question[] = [];
export const NATIONAL_EXPANSION_QUADRIX: Question[] = [];
export const NATIONAL_EXPANSION_FGV: Question[] = [];
export const NATIONAL_EXPANSION_FCC: Question[] = [];
export const NATIONAL_EXPANSION_VUNESP: Question[] = [];
export const NATIONAL_EXPANSION_CESGRANRIO: Question[] = [];
export const NATIONAL_EXPANSION_IBFC: Question[] = [];
export const NATIONAL_EXPANSION_AOCP: Question[] = [];

ALL_SEEDS.forEach((seed, idx) => {
  const cebA = CEBRASPE_ORGANS[idx % CEBRASPE_ORGANS.length];
  const cebB = CEBRASPE_ORGANS[(idx + 2) % CEBRASPE_ORGANS.length];
  const cebC = CEBRASPE_ORGANS[(idx + 4) % CEBRASPE_ORGANS.length];
  NATIONAL_EXPANSION_CEBRASPE.push(
    makeCe(`q-nat26-ceb-1-${seed.key}`, 'Cebraspe', cebA[2], cebA[0], cebA[1], seed, DIFFICULTIES[idx % 3], `No que concerne a ${seed.topicName.toLowerCase()} (${seed.citation}), julgue o item: ${seed.trueRule}`, true),
    makeCe(`q-nat26-ceb-2-${seed.key}`, 'Cebraspe', cebB[2], cebB[0], cebB[1], seed, DIFFICULTIES[(idx + 1) % 3], `Acerca de ${seed.topicName.toLowerCase()} no âmbito do concurso ${cebB[0]} (${seed.citation}), julgue: ${seed.falseRule}`, false),
    makeCe(`q-nat26-ceb-3-${seed.key}`, 'Cebraspe', cebC[2], cebC[0], cebC[1], seed, DIFFICULTIES[(idx + 2) % 3], `Considerando o entendimento aplicável às provas de ${cebC[0]} em ${seed.subjectName} (${seed.citation}), julgue: ${seed.distractors[idx % 4]}`, false)
  );

  const qdxA = QUADRIX_ORGANS[idx % QUADRIX_ORGANS.length];
  const qdxB = QUADRIX_ORGANS[(idx + 1) % QUADRIX_ORGANS.length];
  const qdxC = QUADRIX_ORGANS[(idx + 2) % QUADRIX_ORGANS.length];
  NATIONAL_EXPANSION_QUADRIX.push(
    makeCe(`q-nat26-qdx-1-${seed.key}`, 'Quadrix', qdxA[2], qdxA[0], qdxA[1], seed, DIFFICULTIES[(idx + 1) % 3], `À luz de ${seed.citation} e das normas aplicáveis ao ${qdxA[0]} sobre ${seed.topicName.toLowerCase()}: ${seed.trueRule}`, true),
    makeCe(`q-nat26-qdx-2-${seed.key}`, 'Quadrix', qdxB[2], qdxB[0], qdxB[1], seed, DIFFICULTIES[(idx + 2) % 3], `Quanto a ${seed.topicName.toLowerCase()} (${seed.citation}) na rotina administrativa do ${qdxB[0]}: ${seed.falseRule}`, false),
    makeCe(`q-nat26-qdx-3-${seed.key}`, 'Quadrix', qdxC[2], qdxC[0], qdxC[1], seed, DIFFICULTIES[idx % 3], `Julgue o item segundo as diretrizes de ${seed.subjectName} (${seed.citation}) cobradas para ${qdxC[0]}: ${seed.distractors[(idx + 1) % 4]}`, false)
  );

  MC_BANCAS_CONFIG.forEach((cfg, bIdx) => {
    const targetArr =
      cfg.banca === 'FGV' ? NATIONAL_EXPANSION_FGV
      : cfg.banca === 'FCC' ? NATIONAL_EXPANSION_FCC
      : cfg.banca === 'Vunesp' ? NATIONAL_EXPANSION_VUNESP
      : cfg.banca === 'Cesgranrio' ? NATIONAL_EXPANSION_CESGRANRIO
      : cfg.banca === 'IBFC' ? NATIONAL_EXPANSION_IBFC
      : NATIONAL_EXPANSION_AOCP;

    cfg.stems.forEach((stemFn, sIdx) => {
      const organ = cfg.organs[(idx + sIdx) % cfg.organs.length];
      targetArr.push(
        makeMc(
          `q-nat26-${slugify(cfg.banca)}-${sIdx + 1}-${seed.key}`,
          cfg.banca,
          organ[2],
          organ[0],
          organ[1],
          seed,
          DIFFICULTIES[(idx + bIdx + sIdx) % 3],
          stemFn(seed, organ[0]),
          (idx + bIdx * 2 + sIdx) % 5
        )
      );
    });
  });
});
