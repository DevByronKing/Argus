import { ExamNotice, UserMetrics } from './types';

export const INITIAL_EXAMS: ExamNotice[] = [
  {
    id: 'exam-inss-2026',
    title: 'INSS 2026 - Técnico do Seguro Social',
    institution: 'Instituto Nacional do Seguro Social',
    banca: 'Cebraspe',
    role: 'Técnico do Seguro Social',
    salary: 'R$ 6.596,52',
    vacancies: 1500,
    examDate: '2026-11-15',
    daysRemaining: 75,
    status: 'publicado',
    pdfFileName: 'Edital_Abertura_INSS_2026_Consolidado.pdf',
    uploadedAt: '2026-08-20',
    subjects: [
      {
        id: 'sub-dir-prev',
        name: 'Seguridade Social (Direito Previdenciário)',
        weight: 3,
        relevancePercentage: 58.3,
        totalTopics: 8,
        topics: [
          { id: 'top-prev-1', name: 'Princípios e Diretrizes da Seguridade Social', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 194 e 195 da CF/88'] },
          { id: 'top-prev-2', name: 'Segurados Obrigatórios e Facultativos', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 11 a 14 da Lei 8.213/91'] },
          { id: 'top-prev-3', name: 'Manutenção e Perda da Qualidade de Segurado (Período de Graça)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 15 da Lei 8.213/91'] },
          { id: 'top-prev-4', name: 'Benefícios Previdenciários em Espécie (Aposentadorias e Auxílios)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 8.213/91', 'EC 103/2019'] },
          { id: 'top-prev-5', name: 'Salário de Benefício e Fator Previdenciário', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 29 da Lei 8.213/91'] },
          { id: 'top-prev-6', name: 'Custeio e Financiamento da Seguridade', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 8.212/91'] },
        ]
      },
      {
        id: 'sub-dir-adm',
        name: 'Direito Administrativo',
        weight: 2,
        relevancePercentage: 16.7,
        totalTopics: 6,
        topics: [
          { id: 'top-adm-1', name: 'Regime Jurídico dos Servidores (Lei 8.112/90)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 8.112/90'] },
          { id: 'top-adm-2', name: 'Atos Administrativos (Requisitos, Atributos e Extinção)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Doutrina Hely Lopes Meirelles'] },
          { id: 'top-adm-3', name: 'Poderes Administrativos e Abuso de Poder', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 13.869/19'] },
          { id: 'top-adm-4', name: 'Improbidade Administrativa (Lei 8.429/92 com reforma da Lei 14.230)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 14.230/21'] },
        ]
      },
      {
        id: 'sub-dir-const',
        name: 'Direito Constitucional',
        weight: 2,
        relevancePercentage: 12.5,
        totalTopics: 5,
        topics: [
          { id: 'top-const-1', name: 'Direitos e Garantias Fundamentais (Art. 5º da CF)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 5º, CF/88'] },
          { id: 'top-const-2', name: 'Administração Pública na CF/88 (Art. 37 ao 41)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 37 a 41, CF/88'] },
          { id: 'top-const-3', name: 'Ordem Social e Seguridade na CF', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 193 a 204, CF/88'] },
        ]
      },
      {
        id: 'sub-portugues',
        name: 'Língua Portuguesa',
        weight: 1,
        relevancePercentage: 12.5,
        totalTopics: 5,
        topics: [
          { id: 'top-port-1', name: 'Interpretação e Compreensão de Texto (Cebraspe Style)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-port-2', name: 'Crase e Regência Verbal/Nominal', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-port-3', name: 'Pontuação (Emprego da Vírgula)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-port-4', name: 'Concordância Verbal e Nominal', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado' },
        ]
      }
    ]
  },
  {
    id: 'exam-oab-43',
    title: 'OAB 43º Exame de Ordem Unificado',
    institution: 'Conselho Federal da OAB',
    banca: 'FGV',
    role: 'Advogado',
    salary: 'Honorários Livres',
    vacancies: 9999,
    examDate: '2026-10-25',
    daysRemaining: 54,
    status: 'publicado',
    pdfFileName: 'Edital_OAB_43_Exame.pdf',
    uploadedAt: '2026-08-15',
    subjects: [
      {
        id: 'sub-oab-etica',
        name: 'Ética Profissional e Estatuto da OAB',
        weight: 3,
        relevancePercentage: 20.0,
        totalTopics: 4,
        topics: [
          { id: 'top-etica-1', name: 'Incompatibilidades e Impedimentos', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 27 a 30 do EOAB'] },
          { id: 'top-etica-2', name: 'Sociedade de Advogados e Honorários', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 15 a 17 e Art. 22 do EOAB'] },
          { id: 'top-etica-3', name: 'Infrações e Sanções Disciplinares', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 34 a 43 do EOAB'] }
        ]
      },
      {
        id: 'sub-oab-const',
        name: 'Direito Constitucional',
        weight: 2,
        relevancePercentage: 15.0,
        totalTopics: 4,
        topics: [
          { id: 'top-oab-const-1', name: 'Controle de Constitucionalidade (ADI, ADC, ADPF)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 102 e 103, CF/88'] },
          { id: 'top-oab-const-2', name: 'Ações Constitucionais (MS, HC, HD, Ação Popular)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 5º, LXVIII a LXXIII, CF/88'] }
        ]
      }
    ]
  },
  {
    id: 'exam-pf-2026',
    title: 'Polícia Federal - Agente & Escrivão',
    institution: 'Polícia Federal',
    banca: 'Cebraspe',
    role: 'Agente e Escrivão de Polícia Federal',
    salary: 'R$ 13.900,54',
    vacancies: 1800,
    examDate: '2026-12-10',
    daysRemaining: 102,
    status: 'confirmado',
    pdfFileName: 'Edital_Abertura_PF_2026.pdf',
    uploadedAt: '2026-08-25',
    subjects: [
      {
        id: 'sub-pf-penal',
        name: 'Direito Penal & Legislação Especial Extravagante',
        weight: 3,
        relevancePercentage: 35.0,
        totalTopics: 3,
        topics: [
          { id: 'top-pf-pen-1', name: 'Crimes Contra a Administração Pública e Tráfico', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 312 a 327 do CP', 'Lei 11.343/06'] },
          { id: 'top-pf-pen-2', name: 'Crimes Cibernéticos e Crimes Contra o Sistema Financeiro', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 7.492/86', 'Lei 14.155/21'] },
          { id: 'top-pf-pen-3', name: 'Organizações Criminosas e Lavagem de Capitais', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 12.850/13', 'Lei 9.613/98'] }
        ]
      },
      {
        id: 'sub-pf-ti',
        name: 'Informática Aplicada & Segurança da Informação',
        weight: 3,
        relevancePercentage: 30.0,
        totalTopics: 3,
        topics: [
          { id: 'top-pf-ti-1', name: 'Redes de Computadores, Criptografia e Ransomware', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-pf-ti-2', name: 'Banco de Dados (SQL e NoSQL) & Big Data', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-pf-ti-3', name: 'Programação Básica em Python e R', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-pf-processo-penal',
        name: 'Direito Processual Penal',
        weight: 2,
        relevancePercentage: 15.0,
        totalTopics: 2,
        topics: [
          { id: 'top-pf-proc-1', name: 'Inquérito Policial, Características e Sigilo', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 4º a 23 do CPP'] },
          { id: 'top-pf-proc-2', name: 'Cadeia de Custódia e Meios de Obtenção de Prova', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 158-A a 158-F do CPP'] }
        ]
      },
      {
        id: 'sub-pf-adm-const',
        name: 'Direito Administrativo e Constitucional',
        weight: 2,
        relevancePercentage: 12.0,
        totalTopics: 2,
        topics: [
          { id: 'top-pf-adm-1', name: 'Regime Jurídico Disciplinar e Abuso de Autoridade', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 8.112/90', 'Lei 13.869/19'] },
          { id: 'top-pf-adm-2', name: 'Segurança Pública na CF/88 (Art. 144) e Direitos Fundamentais', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 144, CF/88'] }
        ]
      },
      {
        id: 'sub-pf-portugues',
        name: 'Língua Portuguesa & RLM',
        weight: 1,
        relevancePercentage: 8.0,
        totalTopics: 1,
        topics: [
          { id: 'top-pf-port-1', name: 'Interpretação e Inferência Cebraspe (Certo/Errado)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-prf-2026',
    title: 'PRF - Policial Rodoviário Federal',
    institution: 'Polícia Rodoviária Federal',
    banca: 'Cebraspe',
    role: 'Policial Rodoviário Federal',
    salary: 'R$ 12.600,00',
    vacancies: 1200,
    examDate: '2026-11-20',
    daysRemaining: 85,
    status: 'publicado',
    pdfFileName: 'Edital_Abertura_PRF_2026.pdf',
    uploadedAt: '2026-08-22',
    subjects: [
      {
        id: 'sub-prf-ctb',
        name: 'Legislação de Trânsito (CTB)',
        weight: 3,
        relevancePercentage: 42.0,
        totalTopics: 3,
        topics: [
          { id: 'top-prf-ctb-1', name: 'Normas Gerais de Circulação e Conduta', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 26 a 67 do CTB'] },
          { id: 'top-prf-ctb-2', name: 'Crimes de Trânsito e Embriaguez ao Volante', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 291 a 312-B do CTB'] },
          { id: 'top-prf-ctb-3', name: 'Resoluções do CONTRAN em Vigor', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-prf-penal',
        name: 'Direito Penal & Processo Penal',
        weight: 2,
        relevancePercentage: 25.0,
        totalTopics: 2,
        topics: [
          { id: 'top-prf-pen-1', name: 'Crimes Contra a Vida e Patrimônio', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-prf-pen-2', name: 'Prisão em Flagrante e Perícia de Trânsito', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-prf-geral',
        name: 'Física Aplicada & Língua Portuguesa',
        weight: 2,
        relevancePercentage: 20.0,
        totalTopics: 1,
        topics: [
          { id: 'top-prf-fis-1', name: 'Cinemática, Dinâmica e Atrito de Veículos', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-prf-humanos',
        name: 'Direitos Humanos & Cidadania',
        weight: 1,
        relevancePercentage: 13.0,
        totalTopics: 1,
        topics: [
          { id: 'top-prf-dh-1', name: 'Convenção Americana e Proteção aos Direitos Humanos', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-receita-2026',
    title: 'Receita Federal - Auditor-Fiscal',
    institution: 'Secretaria Especial da Receita Federal do Brasil',
    banca: 'FGV',
    role: 'Auditor-Fiscal da Receita Federal (AFRFB)',
    salary: 'R$ 24.250,00',
    vacancies: 699,
    examDate: '2026-12-05',
    daysRemaining: 98,
    status: 'previsto',
    pdfFileName: 'Edital_Auditor_Receita_Federal_2026.pdf',
    uploadedAt: '2026-08-20',
    subjects: [
      {
        id: 'sub-rec-trib',
        name: 'Direito Tributário & Legislação Aduaneira',
        weight: 3,
        relevancePercentage: 32.0,
        totalTopics: 3,
        topics: [
          { id: 'top-rec-trib-1', name: 'Obrigação, Lançamento e Crédito Tributário', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 113 a 193 do CTN'] },
          { id: 'top-rec-trib-2', name: 'Impostos Federais (IR, IPI, PIS, COFINS) e Reforma Tributária', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['EC 132/2023'] },
          { id: 'top-rec-trib-3', name: 'Processo Administrativo Fiscal (Dec. 70.235/72)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-rec-contab',
        name: 'Contabilidade Geral, Avançada & Custos',
        weight: 3,
        relevancePercentage: 30.0,
        totalTopics: 2,
        topics: [
          { id: 'top-rec-cont-1', name: 'Pronunciamentos CPC (CPC 00, 16, 27, 25)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-rec-cont-2', name: 'DVA, DFC e Consolidação de Demonstrações', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-rec-aduana',
        name: 'Legislação Aduaneira & Comércio Internacional',
        weight: 2,
        relevancePercentage: 18.0,
        totalTopics: 1,
        topics: [
          { id: 'top-rec-adu-1', name: 'Regulamento Aduaneiro e Regimes Aduaneiros Especiais', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Dec. 6.759/09'] }
        ]
      },
      {
        id: 'sub-rec-dados',
        name: 'Fluência em Dados, Auditoria Digital & TI',
        weight: 2,
        relevancePercentage: 20.0,
        totalTopics: 1,
        topics: [
          { id: 'top-rec-ti-1', name: 'Manipulação de Dados SQL, PowerBI e Análise Preditiva', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-tjsp-2026',
    title: 'TJ-SP - Escrevente Técnico Judiciário',
    institution: 'Tribunal de Justiça do Estado de São Paulo',
    banca: 'Vunesp',
    role: 'Escrevente Técnico Judiciário',
    salary: 'R$ 7.200,00',
    vacancies: 572,
    examDate: '2026-10-18',
    daysRemaining: 48,
    status: 'publicado',
    pdfFileName: 'Edital_TJSP_Escrevente_2026.pdf',
    uploadedAt: '2026-08-10',
    subjects: [
      {
        id: 'sub-tj-normas',
        name: 'Normas da Corregedoria Geral da Justiça (NSCGJ)',
        weight: 3,
        relevancePercentage: 28.0,
        totalTopics: 2,
        topics: [
          { id: 'top-tj-norm-1', name: 'Ofícios de Justiça, Escrituração e Livros Obrigatórios', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Tomo I das NSCGJ'] },
          { id: 'top-tj-norm-2', name: 'Processo Eletrônico e Protocolo de Petições no SAJ', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-tj-processo',
        name: 'Direito Processual Civil & Processual Penal',
        weight: 3,
        relevancePercentage: 30.0,
        totalTopics: 2,
        topics: [
          { id: 'top-tj-proc-1', name: 'Atos Processuais, Prazos e Citações no CPC', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 212 a 250 do CPC'] },
          { id: 'top-tj-proc-2', name: 'Prisão em Flagrante e Procedimento do CPP', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-tj-portugues',
        name: 'Língua Portuguesa Vunesp',
        weight: 3,
        relevancePercentage: 24.0,
        totalTopics: 2,
        topics: [
          { id: 'top-tj-port-1', name: 'Sentido Próprio e Figurado, Sinônimos e Antônimos', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-tj-port-2', name: 'Crase, Colocação Pronominal e Regência', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-tj-rlm-ti',
        name: 'Raciocínio Lógico & Informática Aplicada',
        weight: 1,
        relevancePercentage: 18.0,
        totalTopics: 1,
        topics: [
          { id: 'top-tj-rlm-1', name: 'Tabelas-Verdade, Equivalências e Diagramas Lógicos', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-cnu-2026',
    title: 'CNU 2ª Edição - Concurso Nacional Unificado',
    institution: 'Ministério da Gestão e Inovação em Serviços Públicos',
    banca: 'Cesgranrio',
    role: 'Analista de Gestão Pública e Carreiras Federais',
    salary: 'R$ 11.400,00',
    vacancies: 6640,
    examDate: '2026-11-28',
    daysRemaining: 92,
    status: 'previsto',
    pdfFileName: 'Edital_CNU_Bloco_Consolidado.pdf',
    uploadedAt: '2026-08-24',
    subjects: [
      {
        id: 'sub-cnu-politicas',
        name: 'Políticas Públicas & Gestão Governamental',
        weight: 3,
        relevancePercentage: 35.0,
        totalTopics: 2,
        topics: [
          { id: 'top-cnu-pol-1', name: 'Ciclo de Políticas Públicas: Formulação, Implementação e Avaliação', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-cnu-pol-2', name: 'Planejamento Governamental: PPA, LDO e LOA', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-cnu-estado',
        name: 'Desafios do Estado de Direito, Ética & Integridade',
        weight: 2,
        relevancePercentage: 25.0,
        totalTopics: 2,
        topics: [
          { id: 'top-cnu-est-1', name: 'Estado Democrático de Direito e Combate à Corrupção', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-cnu-est-2', name: 'Governança Pública e Lei de Acesso à Informação', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 12.527/11'] }
        ]
      },
      {
        id: 'sub-cnu-diversidade',
        name: 'Diversidade, Direitos Humanos & Inclusão',
        weight: 2,
        relevancePercentage: 20.0,
        totalTopics: 1,
        topics: [
          { id: 'top-cnu-div-1', name: 'Estatuto da Igualdade Racial e Direitos das Minorias', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 12.288/10'] }
        ]
      },
      {
        id: 'sub-cnu-realidade',
        name: 'Realidade Brasileira & Administração Pública Federal',
        weight: 2,
        relevancePercentage: 20.0,
        totalTopics: 1,
        topics: [
          { id: 'top-cnu-real-1', name: 'Desenvolvimento Socioeconômico e Dinâmica Demográfica', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-mpu-2026',
    title: 'MPU 2026 - Técnico e Analista do Ministério Público da União',
    institution: 'Ministério Público da União (MPU)',
    banca: 'FGV',
    role: 'Técnico e Analista do MPU',
    salary: 'R$ 13.994,78',
    vacancies: 420,
    examDate: '2026-10-11',
    daysRemaining: 68,
    status: 'publicado',
    pdfFileName: 'Edital_Abertura_MPU_2026_FGV.pdf',
    uploadedAt: '2026-08-25',
    subjects: [
      {
        id: 'sub-mpu-const',
        name: 'Direito Constitucional & Legislação Aplicada ao MPU',
        weight: 3,
        relevancePercentage: 36.0,
        totalTopics: 3,
        topics: [
          { id: 'top-mpu-1', name: 'Funções Essenciais à Justiça e Lei Complementar nº 75/93', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['LC 75/93', 'Arts. 127 a 130-A da CF/88'] },
          { id: 'top-mpu-2', name: 'Controle de Constitucionalidade e Direitos Fundamentais', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-mpu-adm',
        name: 'Direito Administrativo & Licitações 14.133/21',
        weight: 3,
        relevancePercentage: 30.0,
        totalTopics: 2,
        topics: [
          { id: 'top-mpu-adm-1', name: 'Improbidade Administrativa (Lei 14.230/21) e Processo Administrativo', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 9.784/99', 'Lei 14.230/21'] }
        ]
      },
      {
        id: 'sub-mpu-penal',
        name: 'Direito Penal & Processual Penal',
        weight: 2,
        relevancePercentage: 20.0,
        totalTopics: 2,
        topics: [
          { id: 'top-mpu-pen-1', name: 'Ação Penal, Acordo de Não Persecução Penal (ANPP) e Juiz das Garantias', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 28-A do CPP'] }
        ]
      },
      {
        id: 'sub-mpu-port',
        name: 'Língua Portuguesa FGV',
        weight: 2,
        relevancePercentage: 14.0,
        totalTopics: 1,
        topics: [
          { id: 'top-mpu-port-1', name: 'Reescrita de Frases, Paralelismo Sintático e Argumentação FGV', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-sefaz-sp-2026',
    title: 'SEFAZ-SP 2026 - Auditor Fiscal da Receita Estadual',
    institution: 'Secretaria da Fazenda e Planejamento de SP',
    banca: 'FGV',
    role: 'Auditor Fiscal da Receita Estadual (ICMS-SP)',
    salary: 'R$ 26.850,00',
    vacancies: 200,
    examDate: '2026-11-08',
    daysRemaining: 84,
    status: 'publicado',
    pdfFileName: 'Edital_SEFAZ_SP_Auditor_FGV.pdf',
    uploadedAt: '2026-08-25',
    subjects: [
      {
        id: 'sub-sefaz-trib',
        name: 'Direito Tributário & Legislação Tributária Estadual (ICMS/IPVA/ITCMD)',
        weight: 3,
        relevancePercentage: 38.0,
        totalTopics: 3,
        topics: [
          { id: 'top-sef-1', name: 'Lei Kandir (LC 87/96), Substituição Tributária e IBS Estadual (EC 132/23)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-sefaz-cont',
        name: 'Contabilidade Geral, Avançada & Auditoria Fiscal',
        weight: 3,
        relevancePercentage: 32.0,
        totalTopics: 2,
        topics: [
          { id: 'top-sef-2', name: 'Escrituração Fiscal Digital (EFD/SPED) e CPCs', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-sefaz-ti',
        name: 'Tecnologia da Informação & Ciência de Dados',
        weight: 2,
        relevancePercentage: 30.0,
        totalTopics: 2,
        topics: [
          { id: 'top-sef-3', name: 'Banco de Dados Relacional, SQL e Segurança da Informação', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-pcpa-2026',
    title: 'PC-PA 2026 - Investigador e Escrivão da Polícia Civil do Pará',
    institution: 'Polícia Civil do Estado do Pará',
    banca: 'FGV',
    role: 'Investigador e Escrivão de Polícia Civil',
    salary: 'R$ 9.850,00',
    vacancies: 650,
    examDate: '2026-10-25',
    daysRemaining: 70,
    status: 'publicado',
    pdfFileName: 'Edital_PCPA_2026_FGV.pdf',
    uploadedAt: '2026-08-26',
    subjects: [
      {
        id: 'sub-pcpa-penal',
        name: 'Direito Penal, Processual Penal & Legislação Especial',
        weight: 3,
        relevancePercentage: 40.0,
        totalTopics: 3,
        topics: [
          { id: 'top-pcpa-1', name: 'Inquérito Policial, Prisões Cautelares e Cadeia de Custódia', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-pcpa-2', name: 'Crimes Contra o Patrimônio, Administração e Lei de Drogas', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-pcpa-adm',
        name: 'Direito Administrativo, Constitucional & Lei Orgânica da PC-PA',
        weight: 2,
        relevancePercentage: 30.0,
        totalTopics: 2,
        topics: [
          { id: 'top-pcpa-3', name: 'Estatuto da Polícia Civil do Pará (LC 22/94) e Poder de Polícia', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-pcpa-ti',
        name: 'Noções de Informática, Contabilidade & Língua Portuguesa',
        weight: 2,
        relevancePercentage: 30.0,
        totalTopics: 2,
        topics: [
          { id: 'top-pcpa-4', name: 'Investigação Digital, Redes e Interpretação Textual FGV', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-pcdf-2026',
    title: 'PCDF 2026 - Delegado e Agente de Polícia Civil do DF',
    institution: 'Polícia Civil do Distrito Federal',
    banca: 'Cebraspe',
    role: 'Delegado e Agente de Polícia Civil',
    salary: 'R$ 19.745,00',
    vacancies: 450,
    examDate: '2026-10-18',
    daysRemaining: 62,
    status: 'publicado',
    pdfFileName: 'Edital_PCDF_2026_Cebraspe.pdf',
    uploadedAt: '2026-08-26',
    subjects: [
      {
        id: 'sub-pcdf-penal',
        name: 'Direito Penal, Processo Penal & Criminologia',
        weight: 3,
        relevancePercentage: 45.0,
        totalTopics: 3,
        topics: [
          { id: 'top-pcdf-1', name: 'Teoria do Crime, Tipicidade Conglobante e Jurisprudência STJ/STF', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-pcdf-const',
        name: 'Direito Constitucional, Administrativo & Direitos Humanos',
        weight: 2,
        relevancePercentage: 30.0,
        totalTopics: 2,
        topics: [
          { id: 'top-pcdf-2', name: 'Garantias Constitucionais do Inquérito e Responsabilidade Civil do Estado', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-pcdf-ti',
        name: 'Informática Forense & Contabilidade Aplicada',
        weight: 2,
        relevancePercentage: 25.0,
        totalTopics: 1,
        topics: [
          { id: 'top-pcdf-3', name: 'Segurança Cibernética, Perícia Digital e Rastreamento de Ativos', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-bb-2026',
    title: 'Banco do Brasil 2026 - Escriturário (Agente Comercial & TI)',
    institution: 'Banco do Brasil S.A.',
    banca: 'Cesgranrio',
    role: 'Escriturário - Agente Comercial e Agente de Tecnologia',
    salary: 'R$ 5.864,00 + PLR',
    vacancies: 4000,
    examDate: '2026-11-22',
    daysRemaining: 88,
    status: 'confirmado',
    pdfFileName: 'Matriz_Banco_do_Brasil_2026_Cesgranrio.pdf',
    uploadedAt: '2026-08-26',
    subjects: [
      {
        id: 'sub-bb-vendas',
        name: 'Vendas e Negociação & Atendimento Bancário Digital',
        weight: 3,
        relevancePercentage: 35.0,
        totalTopics: 2,
        topics: [
          { id: 'top-bb-1', name: 'Marketing de Relacionamento, Experiência do Cliente e CDC Bancário', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-bb-bancarios',
        name: 'Conhecimentos Bancários & Sistema Financeiro Nacional',
        weight: 3,
        relevancePercentage: 35.0,
        totalTopics: 2,
        topics: [
          { id: 'top-bb-2', name: 'CMN, BACEN, Pix, Open Finance, Drex e Prevenção à Lavagem de Dinheiro', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-bb-ti-mat',
        name: 'Informática, Matemática Financeira & Português',
        weight: 2,
        relevancePercentage: 30.0,
        totalTopics: 2,
        topics: [
          { id: 'top-bb-3', name: 'Juros Compostos, Sistemas SAC/Price e Segurança Digital', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-caixa-2026',
    title: 'Caixa Econômica Federal 2026 - Técnico Bancário Novo',
    institution: 'Caixa Econômica Federal (CEF)',
    banca: 'Cesgranrio',
    role: 'Técnico Bancário Novo (Geral e TI)',
    salary: 'R$ 5.798,00 + Benefícios',
    vacancies: 3200,
    examDate: '2026-12-06',
    daysRemaining: 100,
    status: 'confirmado',
    pdfFileName: 'Matriz_Caixa_TBN_2026_Cesgranrio.pdf',
    uploadedAt: '2026-08-26',
    subjects: [
      {
        id: 'sub-cef-banc',
        name: 'Conhecimentos Bancários, FGTS & Programas Sociais',
        weight: 3,
        relevancePercentage: 38.0,
        totalTopics: 2,
        topics: [
          { id: 'top-cef-1', name: 'Sistema Financeiro da Habitação, FGTS e Operações de Crédito', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-cef-ti',
        name: 'Tecnologia da Informação & Comportamentos Digitais',
        weight: 3,
        relevancePercentage: 32.0,
        totalTopics: 2,
        topics: [
          { id: 'top-cef-2', name: 'Cibersegurança, LGPD, Inteligência Artificial Generativa e Agilidade', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-cef-mat',
        name: 'Matemática Financeira, Probabilidade & Português',
        weight: 2,
        relevancePercentage: 30.0,
        totalTopics: 1,
        topics: [
          { id: 'top-cef-3', name: 'Equivalência de Capitais, Taxas Efetivas e Interpretação Cesgranrio', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-ibama-2026',
    title: 'IBAMA & ICMBio 2026 - Analista Ambiental e Administrativo',
    institution: 'IBAMA / Ministério do Meio Ambiente',
    banca: 'Cebraspe',
    role: 'Analista Ambiental e Analista Administrativo',
    salary: 'R$ 10.850,00',
    vacancies: 810,
    examDate: '2026-11-29',
    daysRemaining: 94,
    status: 'confirmado',
    pdfFileName: 'Edital_IBAMA_ICMBio_2026_Cebraspe.pdf',
    uploadedAt: '2026-08-26',
    subjects: [
      {
        id: 'sub-ibama-amb',
        name: 'Legislação Ambiental, Licenciamento & SNUC',
        weight: 3,
        relevancePercentage: 45.0,
        totalTopics: 2,
        topics: [
          { id: 'top-iba-1', name: 'Lei de Crimes Ambientais (Lei 9.605/98), Código Florestal e CONAMA', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-ibama-adm',
        name: 'Direito Administrativo, Constitucional & Gestão Pública',
        weight: 2,
        relevancePercentage: 30.0,
        totalTopics: 2,
        topics: [
          { id: 'top-iba-2', name: 'Poder de Polícia Ambiental, Processo Sancionador e Licitações', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-ibama-geo',
        name: 'Geoprocessamento, Ecologia & Língua Portuguesa',
        weight: 2,
        relevancePercentage: 25.0,
        totalTopics: 1,
        topics: [
          { id: 'top-iba-3', name: 'Sensoriamento Remoto da Amazônia, Biomas e Monitoramento via Satélite', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-tse-2026',
    title: 'TSE Unificado & TREs 2026 - Técnico e Analista Judiciário',
    institution: 'Tribunal Superior Eleitoral & TREs',
    banca: 'Cebraspe',
    role: 'Técnico e Analista Judiciário',
    salary: 'R$ 13.994,78',
    vacancies: 412,
    examDate: '2026-12-13',
    daysRemaining: 108,
    status: 'previsto',
    pdfFileName: 'Edital_TSE_Unificado_Cebraspe.pdf',
    uploadedAt: '2026-08-26',
    subjects: [
      {
        id: 'sub-tse-eleitoral',
        name: 'Direito Eleitoral & Resoluções do TSE',
        weight: 3,
        relevancePercentage: 40.0,
        totalTopics: 2,
        topics: [
          { id: 'top-tse-1', name: 'Inelegibilidades (LC 64/90), Partidos Políticos e Eleições (Lei 9.504/97)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-tse-adm-const',
        name: 'Direito Administrativo & Constitucional',
        weight: 3,
        relevancePercentage: 35.0,
        totalTopics: 2,
        topics: [
          { id: 'top-tse-2', name: 'Poder Judiciário na CF/88, Lei 8.112/90 e Licitações 14.133/21', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-tse-port',
        name: 'Língua Portuguesa & Noções de Arquivologia/TI',
        weight: 2,
        relevancePercentage: 25.0,
        totalTopics: 1,
        topics: [
          { id: 'top-tse-3', name: 'Compreensão Textual Cebraspe e Gestão Documental', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-tcu-2026',
    title: 'TCU 2026 - Auditor Federal de Controle Externo',
    institution: 'Tribunal de Contas da União',
    banca: 'FGV',
    role: 'Auditor Federal de Controle Externo (AUFC)',
    salary: 'R$ 26.159,00',
    vacancies: 100,
    examDate: '2026-12-20',
    daysRemaining: 115,
    status: 'previsto',
    pdfFileName: 'Matriz_TCU_Auditor_FGV.pdf',
    uploadedAt: '2026-08-26',
    subjects: [
      {
        id: 'sub-tcu-controle',
        name: 'Controle Externo & Auditoria Governamental (NBASP)',
        weight: 3,
        relevancePercentage: 38.0,
        totalTopics: 2,
        topics: [
          { id: 'top-tcu-1', name: 'Competências Constitucionais do TCU (Art. 71 CF), Lei Orgânica e Normas ISSAI', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-tcu-afo',
        name: 'Administração Financeira e Orçamentária (AFO) & Contabilidade Pública',
        weight: 3,
        relevancePercentage: 32.0,
        totalTopics: 2,
        topics: [
          { id: 'top-tcu-2', name: 'Lei de Responsabilidade Fiscal (LC 101/00), Novo Arcabouço Fiscal e MCASP', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-tcu-dados',
        name: 'Análise de Dados, Estatística & Direito Administrativo',
        weight: 2,
        relevancePercentage: 30.0,
        totalTopics: 1,
        topics: [
          { id: 'top-tcu-3', name: 'Auditoria de Contratos (Lei 14.133/21) e Mineração de Dados Públicos', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-bacen-2026',
    title: 'BACEN 2026 - Analista do Banco Central do Brasil',
    institution: 'Banco Central do Brasil',
    banca: 'Cebraspe',
    role: 'Analista do Banco Central (Economia, Finanças & TI)',
    salary: 'R$ 22.920,00',
    vacancies: 300,
    examDate: '2027-01-24',
    daysRemaining: 140,
    status: 'rumor',
    pdfFileName: 'Matriz_BACEN_Analista_Cebraspe.pdf',
    uploadedAt: '2026-08-26',
    subjects: [
      {
        id: 'sub-bacen-econ',
        name: 'Economia, Macroeconomia & Sistema Financeiro Nacional',
        weight: 3,
        relevancePercentage: 40.0,
        totalTopics: 2,
        topics: [
          { id: 'top-bac-1', name: 'Política Monetária, Metas de Inflação, Basileia III e Regulação Prudencial', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-bacen-cont',
        name: 'Contabilidade de Instituições Financeiras (COSIF) & Finanças',
        weight: 3,
        relevancePercentage: 32.0,
        totalTopics: 1,
        topics: [
          { id: 'top-bac-2', name: 'Derivativos, Risco de Crédito, Mercado de Capitais e COSIF', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-bacen-dir',
        name: 'Direito Constitucional, Administrativo & TI Aplicada',
        weight: 2,
        relevancePercentage: 28.0,
        totalTopics: 1,
        topics: [
          { id: 'top-bac-3', name: 'Autonomia do Banco Central (LC 179/21) e Infraestrutura de Pagamentos', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-cgu-2026',
    title: 'CGU 2026 - Auditor Federal de Finanças e Controle',
    institution: 'Controladoria-Geral da União',
    banca: 'FGV',
    role: 'Auditor Federal de Finanças e Controle (AFFC)',
    salary: 'R$ 23.504,96',
    vacancies: 375,
    examDate: '2027-02-14',
    daysRemaining: 160,
    status: 'rumor',
    pdfFileName: 'Matriz_CGU_Auditor_FGV.pdf',
    uploadedAt: '2026-08-26',
    subjects: [
      {
        id: 'sub-cgu-aud',
        name: 'Auditoria Interna Governamental, Corregedoria & Ouvidoria',
        weight: 3,
        relevancePercentage: 38.0,
        totalTopics: 2,
        topics: [
          { id: 'top-cgu-1', name: 'Lei Anticorrupção (Lei 12.846/13), Acordos de Leniência e Compliance Público', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-cgu-afo',
        name: 'AFO, Finanças Públicas & Contabilidade Aplicada ao Setor Público',
        weight: 3,
        relevancePercentage: 34.0,
        totalTopics: 1,
        topics: [
          { id: 'top-cgu-2', name: 'Execução Orçamentária e Financeira, SIAFI e Demonstrações Contábeis (MCASP)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-cgu-adm',
        name: 'Direito Administrativo, Constitucional & Língua Portuguesa FGV',
        weight: 2,
        relevancePercentage: 28.0,
        totalTopics: 1,
        topics: [
          { id: 'top-cgu-3', name: 'Sindicância, PAD, Improbidade (Lei 14.230/21) e Licitações (Lei 14.133/21)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  },
  {
    id: 'exam-trt-2026',
    title: 'TRT 2026 — Analista e Técnico Judiciário',
    institution: 'Tribunais Regionais do Trabalho (TRT-2, TRT-15, TRT-1)',
    banca: 'FCC',
    role: 'Analista Judiciário (Área Judiciária) & Técnico Judiciário',
    salary: 'R$ 9.052,00 a R$ 15.200,00',
    vacancies: 210,
    examDate: '2026-11-20',
    daysRemaining: 185,
    status: 'confirmado',
    pdfFileName: 'Edital_Verticalizado_TRT_FCC_2026.pdf',
    uploadedAt: '2026-09-12',
    subjects: [
      {
        id: 'sub-trt-trab',
        name: 'Direito do Trabalho & Legislação Social',
        weight: 3,
        relevancePercentage: 36.0,
        totalTopics: 2,
        topics: [
          { id: 'top-trt-1', name: 'Teletrabalho (Lei 14.442/22), Jornada, Banco de Horas e Súmulas do TST', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-trt-2', name: 'Extinção do Contrato, Verbas Rescisórias e Dano Existencial', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-trt-proc',
        name: 'Direito Processual do Trabalho',
        weight: 3,
        relevancePercentage: 34.0,
        totalTopics: 2,
        topics: [
          { id: 'top-trt-3', name: 'Recursos Trabalhistas (RO, RR, Agravos) e Depósito Recursal', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 'top-trt-4', name: 'Audiência Trabalhista, Provas e Rito Sumaríssimo', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: 'sub-trt-pub',
        name: 'Direito Constitucional & Administrativo Aplicado a Tribunais',
        weight: 2,
        relevancePercentage: 30.0,
        totalTopics: 1,
        topics: [
          { id: 'top-trt-5', name: 'Competência da Justiça do Trabalho (Art. 114 CF) e Regime dos Servidores', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ]
  }
];

export const INITIAL_METRICS: UserMetrics = {
  totalAnswered: 0,
  totalCorrect: 0,
  globalAccuracy: 0,
  streakDays: 0,
  estimatedCutoffScore: 78.5,
  probabilityOfPassing: 0,
  errorDistribution: {
    pegadinha_banca: 0,
    lacuna_teorica: 0,
    leitura_apressada: 0,
    curva_esquecimento: 0
  },
  bancaAlignment: [
    { banca: 'Cebraspe', userProficiency: 0, bancaRequirement: 80 },
    { banca: 'FGV', userProficiency: 0, bancaRequirement: 75 },
    { banca: 'FCC', userProficiency: 0, bancaRequirement: 82 },
    { banca: 'Vunesp', userProficiency: 0, bancaRequirement: 85 }
  ]
};
