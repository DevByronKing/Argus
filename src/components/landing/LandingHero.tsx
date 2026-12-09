'use client';

import React, { useState } from 'react';
import { 
  ArrowRight, 
  BrainCircuit, 
  Zap, 
  CheckCircle2, 
  Flame, 
  Activity, 
  Target, 
  RotateCcw,
  Check,
  X,
  Compass,
  Layers,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Crosshair,
  ScrollText,
  ShieldAlert,
  Scale,
  Feather,
  BookOpen
} from 'lucide-react';
import { analytics } from '@/lib/analytics';
import { GoogleAIEngineBadge } from '@/components/GoogleAIEngineBadge';

interface LandingHeroProps {
  onStartEdital: () => void;
  onOpenPricing: () => void;
  onNavigateTab?: (tab: string) => void;
  onStartDiscursivas?: () => void;
  onOpenFlashChallenge?: () => void;
}

interface TrapQuestion {
  id: string;
  banca: string;
  discipline: string;
  difficulty: 'Alta' | 'Extrema' | 'Pegadinha Clássica';
  trapRate: string;
  statement: string;
  options: { label: string; isCorrect: boolean }[];
  explanation: {
    trapName: string;
    trapDetail: string;
    rule: string;
  };
}

const BANCAS_ORDER = [
  'CEBRASPE',
  'FGV',
  'FCC',
  'VUNESP',
  'CESGRANRIO',
  'IBFC',
  'INSTITUTO AOCP',
  'QUADRIX',
] as const;
type TrapBanca = (typeof BANCAS_ORDER)[number];

export const TRAP_QUESTIONS: TrapQuestion[] = [
  // CEBRASPE — Questão 1
  {
    id: 'cebraspe-penal-1',
    banca: 'CEBRASPE',
    discipline: 'Direito Penal • PRF & PF',
    difficulty: 'Pegadinha Clássica',
    trapRate: '79.4% erram',
    statement: 'No crime de contrabando de cigarros em quantidade irrisória para consumo pessoal, aplica-se o princípio da insignificância segundo entendimento pacífico dos tribunais superiores.',
    options: [
      { label: 'Certo', isCorrect: false },
      { label: 'Errado', isCorrect: true },
    ],
    explanation: {
      trapName: 'Distrator da Irrisoriedade Ilusória',
      trapDetail: 'A banca induz você a aplicar a regra geral do descaminho. No contrabando de cigarros, o STF e STJ NÃO admitem insignificância, pois o bem jurídico tutelado é a saúde pública, não o mero valor tributário.',
      rule: 'Súmula 599 e Temas Repetitivos do STJ: inaplicabilidade absoluta.'
    }
  },
  // CEBRASPE — Questão 2
  {
    id: 'cebraspe-const-2',
    banca: 'CEBRASPE',
    discipline: 'Direito Constitucional • PF & TCU',
    difficulty: 'Extrema',
    trapRate: '74.8% erram',
    statement: 'A casa é asilo inviolável do indivíduo, razão pela qual a entrada forçada em domicílio sem mandado judicial em caso de flagrante delito exige prévia autorização do Ministério Público.',
    options: [
      { label: 'Certo', isCorrect: false },
      { label: 'Errado', isCorrect: true },
    ],
    explanation: {
      trapName: 'Exigência Inexistente na CF/88',
      trapDetail: 'O Cebraspe inventa um requisito plausível ("prévia autorização do MP"). No flagrante delito, desastre ou para prestar socorro (art. 5º, XI, CF), o ingresso dispensa mandado e autorização do MP, exigindo apenas fundadas razões justificadas a posteriori (Tema 280 STF).',
      rule: 'Art. 5º, XI, CF/88 + Tema 280/STF: sem exigência de aval prévio do MP.'
    }
  },
  // FGV — Questão 1
  {
    id: 'fgv-admin-1',
    banca: 'FGV',
    discipline: 'Direito Administrativo • OAB & Tribunais',
    difficulty: 'Extrema',
    trapRate: '83.1% erram',
    statement: 'Determinado ato administrativo concedeu vantagem a servidor de boa-fé há quatro anos. A Administração instaurou sindicância interna sigilosa para apurar suposta ilegalidade, sem notificar o interessado. Segundo a Lei nº 9.784/1999, o direito de anular esse ato:',
    options: [
      { label: 'Decai em dez anos, por aplicação subsidiária do prazo geral do Código Civil.', isCorrect: false },
      { label: 'Teve o prazo decadencial interrompido pela simples instauração da sindicância interna.', isCorrect: false },
      { label: 'Decai em cinco anos contados da data em que foi praticado, e somente medida de autoridade que importe impugnação à validade do ato, com ciência do interessado, obsta a decadência.', isCorrect: true },
      { label: 'É imprescritível, pois a Administração pode anular seus atos ilegais a qualquer tempo (Súmula 473/STF).', isCorrect: false },
      { label: 'Decai em cinco anos contados da data em que a autoridade tomou ciência da ilegalidade.', isCorrect: false },
    ],
    explanation: {
      trapName: 'Armadilha Semântica Interrupção vs Notificação',
      trapDetail: 'A FGV troca sutilmente o efeito: o prazo decadencial de 5 anos (Lei 9.784/99, art. 54) NÃO se interrompe por sindicância interna sigilosa, mas apenas por medida de autoridade que importe impugnação com notificação válida do interessado.',
      rule: 'Art. 54, § 2º da Lei 9.784/1999: exige notificação formal do administrado.'
    }
  },
  // FGV — Questão 2
  {
    id: 'fgv-port-2',
    banca: 'FGV',
    discipline: 'Direito Tributário • SEFAZ & Receita',
    difficulty: 'Pegadinha Clássica',
    trapRate: '81.5% erram',
    statement: 'Lei estadual específica concedeu isenção de ICMS a determinada operação. Quanto às obrigações acessórias relacionadas a essa operação, nos termos do Código Tributário Nacional, é correto afirmar que:',
    options: [
      { label: 'Ficam automaticamente dispensadas, pois o acessório segue o principal.', isCorrect: false },
      { label: 'Permanecem exigíveis, pois a exclusão do crédito tributário não dispensa o cumprimento das obrigações acessórias dependentes da obrigação principal.', isCorrect: true },
      { label: 'Só permanecem exigíveis se a lei isentiva assim previr expressamente.', isCorrect: false },
      { label: 'Extinguem-se com a publicação da lei isentiva, por se tratar de hipótese de extinção do crédito tributário.', isCorrect: false },
      { label: 'Dependem de convênio do CONFAZ para continuarem exigíveis.', isCorrect: false },
    ],
    explanation: {
      trapName: 'Inversão da Autonomia das Obrigações',
      trapDetail: 'Clássico da FGV! Pelo art. 175, parágrafo único do CTN, a exclusão do crédito tributário (isenção ou anistia) NÃO dispensa o cumprimento das obrigações acessórias dependentes da obrigação principal.',
      rule: 'CTN, Art. 175, parágrafo único: obrigação acessória permanece exigível.'
    }
  },
  // VUNESP — Questão 1
  {
    id: 'vunesp-const-1',
    banca: 'VUNESP',
    discipline: 'Direito Constitucional • TJ-SP',
    difficulty: 'Alta',
    trapRate: '71.8% erram',
    statement: 'Segundo a classificação de José Afonso da Silva, as normas constitucionais de eficácia contida possuem aplicabilidade:',
    options: [
      { label: 'Direta, imediata e integral, sendo insuscetíveis de qualquer restrição.', isCorrect: false },
      { label: 'Indireta, mediata e reduzida, dependendo de lei integradora para produzir efeitos.', isCorrect: false },
      { label: 'Direta, imediata e integral, admitindo restrição legislativa infraconstitucional superveniente.', isCorrect: false },
      { label: 'Direta e imediata, mas possivelmente não integral, pois sujeitas a restrições previstas pelo legislador infraconstitucional.', isCorrect: true },
      { label: 'Programática, limitando-se a traçar diretrizes a serem cumpridas pelo Estado.', isCorrect: false },
    ],
    explanation: {
      trapName: 'Distrator da Integralidade Técnica',
      trapDetail: 'Atenção cirúrgica à terminologia de José Afonso da Silva: normas contidas são de aplicabilidade direta e imediata, mas NÃO integral (são "não-integral" ou restringíveis). Apenas as normas plenas são integrais.',
      rule: 'Classificação Clássica: Contida = Direta, Imediata e NÃO-Integral.'
    }
  },
  // VUNESP — Questão 2
  {
    id: 'vunesp-proc-2',
    banca: 'VUNESP',
    discipline: 'Processo Civil • TJ-SP Escrevente',
    difficulty: 'Pegadinha Clássica',
    trapRate: '75.3% erram',
    statement: 'Nos termos do Código de Processo Civil, a contagem de prazos em dias úteis aplica-se:',
    options: [
      { label: 'Somente aos prazos processuais.', isCorrect: true },
      { label: 'A todos os prazos previstos em lei, inclusive aos de prescrição e decadência do Código Civil.', isCorrect: false },
      { label: 'Apenas aos prazos fixados pelo juiz, sendo os prazos legais contados em dias corridos.', isCorrect: false },
      { label: 'Aos prazos processuais e aos decadenciais, mas não aos prescricionais.', isCorrect: false },
      { label: 'Somente aos prazos recursais, contando-se os demais em dias corridos.', isCorrect: false },
    ],
    explanation: {
      trapName: 'Troca Cirúrgica: Processual vs Material',
      trapDetail: 'A Vunesp adora a letra fria do art. 219, parágrafo único do CPC: a contagem em dias úteis aplica-se SOMENTE aos prazos processuais, jamais aos prazos de direito material (prescrição e decadência são em dias corridos).',
      rule: 'Art. 219, parágrafo único do CPC: dias úteis = apenas prazos processuais.'
    }
  },
  // FCC — Questão 1
  {
    id: 'fcc-procpenal-1',
    banca: 'FCC',
    discipline: 'Direito Proc. Penal • Tribunais & TRT',
    difficulty: 'Alta',
    trapRate: '76.2% erram',
    statement: 'Inquérito policial foi arquivado por decisão judicial, a pedido do Ministério Público, com fundamento na manifesta atipicidade do fato. Segundo o entendimento do STF e do STJ, essa decisão:',
    options: [
      { label: 'Faz coisa julgada apenas formal, permitindo o desarquivamento diante de novas provas (Súmula 524/STF).', isCorrect: false },
      { label: 'Não faz coisa julgada, podendo o Ministério Público oferecer denúncia a qualquer tempo.', isCorrect: false },
      { label: 'Somente faz coisa julgada material se homologada pelo Procurador-Geral de Justiça.', isCorrect: false },
      { label: 'Faz coisa julgada material apenas quando o arquivamento se fundar em ausência de provas.', isCorrect: false },
      { label: 'Faz coisa julgada formal e material, impedindo a reabertura das investigações ainda que surjam novas provas.', isCorrect: true },
    ],
    explanation: {
      trapName: 'Distrator da Coisa Julgada Penal',
      trapDetail: 'A FCC tenta induzir o erro misturando falta de provas com atipicidade. O arquivamento fundado em atipicidade manifesta faz coisa julgada material e formal, impedindo a reabertura do inquérito mesmo se surgirem novas provas.',
      rule: 'Entendimento vinculante e pacificado do STF e STJ.'
    }
  },
  // FCC — Questão 2
  {
    id: 'fcc-admin-2',
    banca: 'FCC',
    discipline: 'Direito Administrativo • TRT & TRE',
    difficulty: 'Pegadinha Clássica',
    trapRate: '78.6% erram',
    statement: 'Quanto à revogação dos atos administrativos, é correto afirmar:',
    options: [
      { label: 'Atos vinculados podem ser revogados por conveniência e oportunidade, respeitados os direitos adquiridos.', isCorrect: false },
      { label: 'A revogação produz efeitos ex tunc, desconstituindo os efeitos já produzidos pelo ato.', isCorrect: false },
      { label: 'Atos vinculados não podem ser revogados, pois não comportam juízo de conveniência e oportunidade, podendo apenas ser anulados se ilegais.', isCorrect: true },
      { label: 'Somente o Poder Judiciário pode revogar atos administrativos discricionários.', isCorrect: false },
      { label: 'A revogação é cabível em relação a atos que já exauriram seus efeitos.', isCorrect: false },
    ],
    explanation: {
      trapName: 'Armadilha Revogação de Ato Vinculado',
      trapDetail: 'Pegadinha clássica da FCC! Atos vinculados NÃO comportam juízo de mérito (conveniência e oportunidade), portanto NÃO podem ser revogados — apenas anulados em caso de ilegalidade.',
      rule: 'Súmula 473 STF + Doutrina Majoritária: somente atos discricionários são revogáveis.'
    }
  },
  // CESGRANRIO — Questão 1
  {
    id: 'cesgranrio-banc-1',
    banca: 'CESGRANRIO',
    discipline: 'Conhecimentos Bancários • BB & Caixa',
    difficulty: 'Pegadinha Clássica',
    trapRate: '77.4% erram',
    statement: 'No Sistema Financeiro Nacional, a competência para fiscalizar diretamente as instituições financeiras e emitir papel-moeda pertence:',
    options: [
      { label: 'Ao Conselho Monetário Nacional, órgão executivo máximo do sistema.', isCorrect: false },
      { label: 'À Comissão de Valores Mobiliários.', isCorrect: false },
      { label: 'Ao Ministério da Fazenda, por delegação do CMN.', isCorrect: false },
      { label: 'Ao Banco Central do Brasil, cabendo ao CMN a função normativa de formular a política da moeda e do crédito.', isCorrect: true },
      { label: 'Ao Banco do Brasil, na qualidade de agente financeiro do Tesouro Nacional.', isCorrect: false },
    ],
    explanation: {
      trapName: 'Troca Órgão Normativo vs Supervisor',
      trapDetail: 'Clássica da Cesgranrio! O CMN é órgão exclusivamente NORMATIVO (formula a política da moeda e do crédito). Quem fiscaliza instituições financeiras e executa a emissão de papel-moeda é o Banco Central (BACEN).',
      rule: 'Lei 4.595/1964: CMN = normativo; BACEN = supervisor/executor.'
    }
  },
  // CESGRANRIO — Questão 2
  {
    id: 'cesgranrio-cnu-2',
    banca: 'CESGRANRIO',
    discipline: 'Políticas Públicas • CNU & BNDES',
    difficulty: 'Alta',
    trapRate: '73.1% erram',
    statement: 'Um investidor possui, na mesma instituição financeira, CDB, cotas de fundo de investimento e ações custodiadas na corretora do grupo. A garantia ordinária do Fundo Garantidor de Créditos (FGC), de até R$ 250 mil por CPF e por instituição, cobre:',
    options: [
      { label: 'Apenas o CDB, não alcançando cotas de fundos de investimento nem ações.', isCorrect: true },
      { label: 'Todos os ativos, até o limite global de R$ 250 mil.', isCorrect: false },
      { label: 'O CDB e as cotas de fundos, mas não as ações.', isCorrect: false },
      { label: 'Apenas as ações, por estarem custodiadas em nome do investidor.', isCorrect: false },
      { label: 'Nenhum dos ativos, pois o FGC cobre exclusivamente a caderneta de poupança.', isCorrect: false },
    ],
    explanation: {
      trapName: 'Extensão Indevida de Garantia FGC',
      trapDetail: 'O FGC protege depósitos à vista, poupança, CDB, RDB, LCI e LCA, mas NÃO cobre fundos de investimento, ações, debêntures nem previdência privada (PGBL/VGBL).',
      rule: 'Resolução CMN / Regulamento FGC: fundos e ações não têm garantia do FGC.'
    }
  },
  // IBFC — Questão 1
  {
    id: 'ibfc-sus-1',
    banca: 'IBFC',
    discipline: 'Legislação do SUS • EBSERH',
    difficulty: 'Pegadinha Clássica',
    trapRate: '76.9% erram',
    statement: 'De acordo com a Lei nº 8.142/1990, a Conferência de Saúde:',
    options: [
      { label: 'Reúne-se a cada dois anos e possui caráter permanente e deliberativo.', isCorrect: false },
      { label: 'Atua na formulação de estratégias e no controle da execução da política de saúde, inclusive nos aspectos econômicos e financeiros.', isCorrect: false },
      { label: 'É composta exclusivamente por gestores públicos e prestadores de serviço.', isCorrect: false },
      { label: 'É convocada anualmente pelo Ministério Público.', isCorrect: false },
      { label: 'Reúne-se a cada quatro anos, com representação dos vários segmentos sociais, para avaliar a situação de saúde e propor diretrizes para a formulação da política de saúde.', isCorrect: true },
    ],
    explanation: {
      trapName: 'Inversão Conferência vs Conselho de Saúde',
      trapDetail: 'A IBFC mistura as duas instâncias colegiadas: a Conferência de Saúde reúne-se a cada 4 ANOS (para avaliar e propor diretrizes). Quem possui caráter permanente e deliberativo é o CONSELHO de Saúde.',
      rule: 'Lei 8.142/1990, Art. 1º, §§ 1º e 2º: Conferência = 4 anos; Conselho = permanente e deliberativo.'
    }
  },
  // IBFC — Questão 2
  {
    id: 'ibfc-adm-2',
    banca: 'IBFC',
    discipline: 'Direito Administrativo • Correios & TJ-PE',
    difficulty: 'Alta',
    trapRate: '72.4% erram',
    statement: 'Acerca da organização da Administração Pública, a desconcentração administrativa:',
    options: [
      { label: 'Cria nova pessoa jurídica, vinculada à Administração Direta apenas por controle finalístico.', isCorrect: false },
      { label: 'Consiste na distribuição interna de competências mediante criação de órgãos sem personalidade jurídica própria, mantida a hierarquia.', isCorrect: true },
      { label: 'Ocorre exclusivamente por meio de contrato de concessão de serviço público.', isCorrect: false },
      { label: 'É sinônimo de descentralização por outorga legal.', isCorrect: false },
      { label: 'Só é admitida no âmbito do Poder Executivo federal.', isCorrect: false },
    ],
    explanation: {
      trapName: 'Troca Desconcentração vs Descentralização',
      trapDetail: 'DesCONcentração cria ÓRGÃOS internos (sem personalidade jurídica própria, com hierarquia). Quem cria nova pessoa jurídica com controle finalístico é a desCENtralização.',
      rule: 'Mnemônico de Ouro: DesCOncentração = Órgãos; DesCEntralização = Entidades.'
    }
  },
  // INSTITUTO AOCP — Questão 1
  {
    id: 'aocp-penal-1',
    banca: 'INSTITUTO AOCP',
    discipline: 'Direito Penal • PC-GO & PM-DF',
    difficulty: 'Pegadinha Clássica',
    trapRate: '80.2% erram',
    statement: 'Sobre o arrependimento posterior, previsto no art. 16 do Código Penal, assinale a alternativa correta.',
    options: [
      { label: 'Nos crimes cometidos sem violência ou grave ameaça à pessoa, reparado o dano ou restituída a coisa até o recebimento da denúncia ou da queixa, por ato voluntário do agente, a pena será reduzida de um a dois terços.', isCorrect: true },
      { label: 'Aplica-se a qualquer crime, inclusive aos praticados com grave ameaça, desde que o dano seja reparado antes da sentença.', isCorrect: false },
      { label: 'Extingue a punibilidade do agente que repara integralmente o dano.', isCorrect: false },
      { label: 'Exige a reparação do dano até o trânsito em julgado da sentença condenatória.', isCorrect: false },
      { label: 'Reduz a pena de um sexto a um terço, independentemente do momento da reparação.', isCorrect: false },
    ],
    explanation: {
      trapName: 'Dupla Armadilha (Violência + Momento)',
      trapDetail: 'A AOCP inseriu dois erros literais: o arrependimento posterior só cabe em crimes SEM violência ou grave ameaça à pessoa E a reparação deve ocorrer até o RECEBIMENTO da denúncia ou queixa (não até a sentença).',
      rule: 'Art. 16 do Código Penal: sem violência/grave ameaça + até o recebimento da denúncia.'
    }
  },
  // INSTITUTO AOCP — Questão 2
  {
    id: 'aocp-const-2',
    banca: 'INSTITUTO AOCP',
    discipline: 'Direito Constitucional • Polícia Penal',
    difficulty: 'Alta',
    trapRate: '74.5% erram',
    statement: 'Servidor público teve negado pela Administração o acesso aos autos de processo administrativo disciplinar instaurado contra um colega de repartição. Para obter judicialmente esse acesso, o instrumento constitucional adequado é:',
    options: [
      { label: 'O habeas data, por se tratar de informação constante de registro de entidade pública.', isCorrect: false },
      { label: 'O habeas corpus.', isCorrect: false },
      { label: 'O mandado de injunção.', isCorrect: false },
      { label: 'A ação popular.', isCorrect: false },
      { label: 'O mandado de segurança, pois o habeas data protege apenas informações relativas à pessoa do próprio impetrante.', isCorrect: true },
    ],
    explanation: {
      trapName: 'Confusão Habeas Data vs Mandado de Segurança',
      trapDetail: 'O Habeas Data tem caráter personalíssimo — protege apenas informações relativas à pessoa do PRÓPRIO impetrante (art. 5º, LXXII, CF). Para acesso a informações públicas de interesse geral/terceiros, cabe Mandado de Segurança.',
      rule: 'Art. 5º, LXXII, CF/88 + Lei 9.507/97: Habeas Data = dados pessoais do impetrante.'
    }
  },
  // QUADRIX — Questão 1
  {
    id: 'quadrix-conselho-1',
    banca: 'QUADRIX',
    discipline: 'Conselhos Profissionais • CRM & CREA',
    difficulty: 'Pegadinha Clássica',
    trapRate: '78.9% erram',
    statement: 'Os conselhos de fiscalização profissional possuem natureza jurídica de autarquias especiais e podem delegar livremente seu poder de polícia sancionatório a entidades privadas conveniadas.',
    options: [
      { label: 'Certo', isCorrect: false },
      { label: 'Errado', isCorrect: true },
    ],
    explanation: {
      trapName: 'Delegação Indevida de Poder Sancionatório',
      trapDetail: 'O STF (ADI 1.717 e Tema 532) definiu que conselhos de fiscalização são autarquias corporativas e a aplicação de sanções de poder de polícia é indelegável a pessoas jurídicas de direito privado.',
      rule: 'ADI 1.717/STF: fiscalização profissional é atividade típica de Estado (autarquia).'
    }
  },
  // QUADRIX — Questão 2
  {
    id: 'quadrix-lgpd-2',
    banca: 'QUADRIX',
    discipline: 'Informática & LGPD • COREN & SEDF',
    difficulty: 'Alta',
    trapRate: '75.1% erram',
    statement: 'Segundo a LGPD (Lei nº 13.709/2018), os dados anonimizados são sempre considerados dados pessoais para todos os efeitos legais, mesmo quando o processo de anonimização não puder ser revertido.',
    options: [
      { label: 'Certo', isCorrect: false },
      { label: 'Errado', isCorrect: true },
    ],
    explanation: {
      trapName: 'Inversão Literal do Art. 12 da LGPD',
      trapDetail: 'Pelo art. 12 da LGPD, dados anonimizados NÃO são considerados dados pessoais para os fins da lei, salvo quando o processo ao qual foram submetidos puder ser revertido utilizando esforços razoáveis.',
      rule: 'Lei 13.709/2018, Art. 12: dado anonimizado irreversível não é dado pessoal.'
    }
  }
];

export const LandingHero: React.FC<LandingHeroProps> = ({ 
  onStartEdital, 
  onOpenPricing, 
  onNavigateTab, 
  onStartDiscursivas,
  onOpenFlashChallenge
}) => {
  const [activeBanca, setActiveBanca] = useState<TrapBanca>('CEBRASPE');
  const [questionSlot, setQuestionSlot] = useState<0 | 1>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  const bancaQuestions = TRAP_QUESTIONS.filter((q) => q.banca === activeBanca);
  const currentTrap = bancaQuestions[questionSlot] || TRAP_QUESTIONS[0];
  // Cebraspe/Quadrix usam itens Certo/Errado; demais bancas usam múltipla escolha (A–E).
  const isTrueFalseTrap = currentTrap.options.length === 2;

  const handleSelectOption = (idx: number) => {
    setSelectedAnswer(idx);
    setIsRevealed(true);
  };

  const handleSelectBanca = (banca: TrapBanca) => {
    setActiveBanca(banca);
    setQuestionSlot(0);
    setSelectedAnswer(null);
    setIsRevealed(false);
  };

  const handleSelectSlot = (slot: 0 | 1) => {
    setQuestionSlot(slot);
    setSelectedAnswer(null);
    setIsRevealed(false);
  };

  const handleNextQuestion = () => {
    if (questionSlot === 0 && bancaQuestions.length > 1) {
      handleSelectSlot(1);
    } else {
      const currentBancaIdx = BANCAS_ORDER.indexOf(activeBanca);
      const nextBanca = BANCAS_ORDER[(currentBancaIdx + 1) % BANCAS_ORDER.length];
      handleSelectBanca(nextBanca);
    }
  };

  return (
    <div className="relative overflow-hidden font-sans">
      {/* Dynamic Ambient Mesh Canvas (Vibrant & High Energy) */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        {/* Architectural Tech Blueprint Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#E2E8F0_1px,transparent_1px),linear-gradient(to_bottom,#E2E8F0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1E293B_1px,transparent_1px),linear-gradient(to_bottom,#1E293B_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_70%,transparent_100%)] opacity-40" />

        {/* Luminous Glow Auras */}
        <div className="absolute -top-24 left-1/4 w-[min(600px,100vw)] h-[320px] sm:h-[400px] bg-gradient-to-tr from-indigo-500/25 via-blue-500/20 to-emerald-400/20 rounded-full blur-[110px] dark:from-indigo-600/35 dark:via-blue-600/25 dark:to-emerald-500/20" />
        <div className="absolute top-36 right-10 w-[min(450px,90vw)] h-[360px] sm:h-[450px] bg-emerald-500/15 rounded-full blur-[100px] dark:bg-emerald-600/20" />
      </div>

      <section className="relative pt-6 sm:pt-10 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        {/* ========================================================================= */}
        {/* SPLIT HERO: TEXTO DE IMPACTO À ESQUERDA + COCKPIT AO VIVO À DIREITA      */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 xl:gap-12 items-center">
          
          {/* Coluna Esquerda (5 ou 6 colunas): Mensagem Principal & Conversão */}
          <div className="lg:col-span-6 xl:col-span-5 text-left space-y-5">
            
            {/* Posicionamento & Selos Oficiais */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <GoogleAIEngineBadge variant="hero" />
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50/90 dark:bg-indigo-950/80 border border-indigo-200/90 dark:border-indigo-800 text-xs shadow-xs backdrop-blur-md">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className="font-bold text-[11px] text-indigo-700 dark:text-indigo-300">
                    Acelerador de Precisão
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    Bancas 2026
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-indigo-600 to-emerald-500 shrink-0" />
                <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 tracking-tight leading-snug">
                  Ecossistema de IA Aplicada a Estudos de Concursos Públicos e Exame de Ordem do Brasil
                </p>
              </div>
            </div>

            {/* Main Headline with Contrast & Vibrant Gradient */}
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.14] text-slate-900 dark:text-slate-50">
              Pare de colecionar PDFs. <br />
              <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 dark:from-indigo-400 dark:via-blue-400 dark:to-emerald-400 bg-clip-text text-transparent underline decoration-emerald-500/40 decoration-wavy decoration-2">
                Nós desarmamos a banca
              </span>{' '}
              antes da prova.
            </h1>

            {/* Subtitle / Narrativa Elevada */}
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
              Você não é reprovado por falta de conteúdo, mas pelos distratores e pegadinhas que a banca armou e você não viu a olho nu. 
              Com visão onisciente sobre o seu edital — seja em concursos públicos ou no Exame de Ordem (OAB) —, o <strong className="font-extrabold text-indigo-600 dark:text-indigo-400">Argus</strong> expõe as armadilhas psicométricas das bancas examinadoras, neutraliza seus pontos cegos e blinda sua pontuação para você romper a barreira dos 80% de acertos.
            </p>

            {/* CTA Buttons - Linha Principal (Diagnóstico & Planos) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                onClick={() => {
                  analytics.track('cta_clicked', {
                    location: 'landing_hero_primary',
                    cta_label: 'Desarmar Meu Edital',
                  });
                  onStartEdital();
                }}
                className="min-h-[48px] px-6 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-black text-sm sm:text-base shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2.5 transition-all transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <BrainCircuit className="w-5 h-5 text-emerald-300 shrink-0" />
                <span>Desarmar Meu Edital</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              
              <button
                onClick={() => {
                  analytics.track('paywall_cta_clicked', {
                    location: 'landing_hero_secondary',
                    cta_label: 'Ver Planos & Preços',
                  });
                  const pricingSection = document.getElementById('pricing');
                  if (pricingSection) {
                    pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  } else {
                    onOpenPricing();
                  }
                }}
                className="min-h-[48px] px-5 py-3.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border-2 border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer whitespace-nowrap shrink-0"
              >
                <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Ver Planos &amp; Preços</span>
              </button>
            </div>

            {/* Quick Challenge Hook - Desafio Rápido de 2 Minutos (Design Destaque Ouro/Âmbar de Alta Visibilidade) */}
            {onOpenFlashChallenge && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    analytics.track('cta_clicked', {
                      location: 'landing_hero_flash_challenge',
                      cta_label: 'Desafio 3 Pegadinhas',
                    });
                    onOpenFlashChallenge();
                  }}
                  className="w-full max-w-full inline-flex items-center justify-between gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-300 hover:via-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs sm:text-sm transition-all transform hover:-translate-y-0.5 cursor-pointer shadow-lg shadow-amber-500/30 border-2 border-amber-300/80 ring-2 ring-amber-400/40 group active:scale-95"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 rounded-lg bg-slate-950/20 flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4 text-slate-950 fill-slate-950 animate-pulse group-hover:scale-110 transition-transform" />
                    </div>
                    <span className="font-black text-slate-950 tracking-tight truncate">
                      Desafio das 3 Pegadinhas
                    </span>
                    <span className="hidden xl:inline text-xs font-bold text-slate-900/80 shrink-0">
                      (2 min)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-slate-950 text-amber-300 shrink-0 shadow-xs">
                      Teste de Nivelamento
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-950 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              </div>
            )}

            {/* Micro-trust indicators */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400 font-semibold pt-1">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Acesso Imediato
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Garantia 7 Dias (CDC)
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Gabaritos &amp; TRI 2026
              </span>
            </div>

            {/* Faixa Útil de Cobertura das Bancas & OAB */}
            <div className="pt-2.5 flex items-center gap-3 border-t border-slate-200/80 dark:border-slate-800/80">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/25 ring-1 ring-indigo-500/30">
                <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-snug">
                <strong className="text-slate-900 dark:text-slate-200 font-bold">
                  Bancas &amp; OAB Mapeadas:
                </strong>{' '}
                Calibração psicométrica ativa contra pegadinhas para{' '}
                <strong className="text-indigo-600 dark:text-indigo-400 font-bold">
                  FGV, Cebraspe, FCC, Vunesp e Exame de Ordem
                </strong>.
              </p>
            </div>

          </div>

          {/* Coluna Direita (6 ou 7 colunas): COCKPIT INTERATIVO VISÍVEL E EXPANDIDO */}
          <div className="lg:col-span-6 xl:col-span-7">
            <div className="p-1 rounded-3xl bg-gradient-to-br from-indigo-500/40 via-blue-500/30 to-emerald-500/40 shadow-2xl">
              <div className="p-6 sm:p-7 xl:p-8 rounded-[22px] bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-5 shadow-inner">
                
                {/* Header do Cockpit: Estilo Terminal MacOS Ampliado */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-rose-500" />
                      <div className="w-3 h-3 rounded-full bg-amber-500" />
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    </div>
                    <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 ml-1">
                      Simulador de Pegadinhas • Teste ao Vivo
                    </span>
                  </div>

                  {/* Seletor de Bancas (Todas as 8 Bancas da Anamnese — Quebra limpa no mobile) */}
                  <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-800/90 p-1 rounded-xl">
                    {BANCAS_ORDER.map((banca) => (
                      <button
                        key={banca}
                        type="button"
                        onClick={() => handleSelectBanca(banca)}
                        className={`
                          px-2 py-1 rounded-lg text-[11px] sm:text-xs font-black font-mono transition-all cursor-pointer
                          ${activeBanca === banca 
                            ? 'bg-indigo-600 text-white shadow-sm' 
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }
                        `}
                      >
                        {banca === 'INSTITUTO AOCP' ? 'AOCP' : banca}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Informações da Questão em Destaque + Alternador Questão 1/2 e 2/2 */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full font-black bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs">
                      {currentTrap.banca}
                    </span>
                    <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => handleSelectSlot(0)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-black transition-all cursor-pointer ${
                          questionSlot === 0
                            ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                        }`}
                      >
                        Questão 1/2
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectSlot(1)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-black transition-all cursor-pointer ${
                          questionSlot === 1
                            ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                        }`}
                      >
                        Questão 2/2
                      </button>
                    </div>
                    <span className="text-slate-600 dark:text-slate-400 font-bold text-xs sm:text-sm">{currentTrap.discipline}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold font-mono text-xs sm:text-sm">
                    <Flame className="w-4 h-4" />
                    <span>Índice de Queda: {currentTrap.trapRate}</span>
                  </div>
                </div>

                {/* Enunciado Técnico da Questão (Tipografia e Área Ampliadas) */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                  <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                    {isTrueFalseTrap ? `"${currentTrap.statement}"` : currentTrap.statement}
                  </p>
                </div>

                {/* Opções Interativas de Resposta: Certo/Errado (Cebraspe/Quadrix) ou alternativas A–E (múltipla escolha) */}
                <div className={isTrueFalseTrap ? 'grid grid-cols-2 gap-3 sm:gap-4' : 'flex flex-col gap-2.5'}>
                  {currentTrap.options.map((opt, idx) => {
                    const isSelected = selectedAnswer === idx;
                    const isCorrect = opt.isCorrect;
                    let buttonStyle = 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-slate-800 dark:text-slate-200 shadow-sm';

                    if (isRevealed) {
                      if (isCorrect) {
                        buttonStyle = 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/30';
                      } else if (isSelected && !isCorrect) {
                        buttonStyle = 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-300 ring-2 ring-rose-500/30';
                      } else if (!isTrueFalseTrap) {
                        buttonStyle = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 opacity-60';
                      }
                    }

                    if (!isTrueFalseTrap) {
                      const letter = String.fromCharCode(65 + idx);
                      return (
                        <button
                          key={`${currentTrap.id}-${letter}`}
                          type="button"
                          onClick={() => handleSelectOption(idx)}
                          disabled={isRevealed}
                          className={`
                            w-full min-h-[48px] p-3 sm:p-3.5 rounded-2xl border-2 text-left text-xs sm:text-sm font-semibold leading-relaxed transition-all flex items-start gap-3 cursor-pointer disabled:cursor-default
                            ${buttonStyle}
                          `}
                        >
                          <span className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shrink-0 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            {letter}
                          </span>
                          <span className="flex-1 pt-0.5">{opt.label}</span>
                          {isRevealed && isCorrect && <Check className="w-5 h-5 mt-0.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                          {isRevealed && isSelected && !isCorrect && <X className="w-5 h-5 mt-0.5 text-rose-600 dark:text-rose-400 shrink-0" />}
                        </button>
                      );
                    }

                    return (
                      <button
                        key={`${currentTrap.id}-${opt.label}`}
                        type="button"
                        onClick={() => handleSelectOption(idx)}
                        disabled={isRevealed}
                        className={`
                          p-3.5 sm:p-4 rounded-2xl border-2 font-black text-sm sm:text-base transition-all flex items-center justify-between cursor-pointer hover:scale-[1.01] active:scale-[0.99]
                          ${buttonStyle}
                        `}
                      >
                        <span>Gabarito: <strong>{opt.label}</strong></span>
                        {isRevealed && isCorrect && <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                        {isRevealed && isSelected && !isCorrect && <X className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Revelação do Diagnóstico Cognitivo da IA (Área de Feedback Ampliada) */}
                {isRevealed && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-indigo-50/90 via-white to-emerald-50/90 dark:from-indigo-950/50 dark:via-slate-900 dark:to-emerald-950/50 border border-indigo-200 dark:border-indigo-800 space-y-2.5 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          Blindagem Cognitiva Ativada
                        </span>
                      </div>
                      <span className="text-xs font-black text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-950 px-2.5 py-0.5 rounded-full">
                        {currentTrap.explanation.trapName}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                      {currentTrap.explanation.trapDetail}
                    </p>

                    <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-indigo-700 dark:text-indigo-300 font-black">
                        💡 {currentTrap.explanation.rule}
                      </span>
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="inline-flex items-center gap-1 text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{questionSlot === 0 ? `Questão 2 da ${activeBanca}` : 'Próxima Banca'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Mini status footer inside Cockpit (sem botão duplicado com o hero principal) */}
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span>
                      O Argus decodifica <strong>todas as pegadinhas do seu concurso ou Exame da OAB</strong>.
                    </span>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-lg">
                    ⚡ 1.100+ Auditadas • 8 Bancas + IA
                  </span>
                </div>

              </div>
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* BENTO GRID DE RECURSOS REAIS: COMO O ARGUS BLINDA VOCÊ                    */}
        {/* ========================================================================= */}
        <div className="mt-16 sm:mt-22 text-left max-w-7xl mx-auto">
          <div className="mb-8 text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 text-[11px] font-mono font-bold text-indigo-700 dark:text-indigo-400">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Ferramentas de Engenharia Reversa da Aprovação</span>
            </div>
            <h2 className="text-2xl sm:text-3xl xl:text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              Como o Argus blinda você contra reprovações
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium">
              Conheça os 6 pilares tecnológicos desenvolvidos para antecipar a malícia do examinador e romper a barreira dos 80% de acertos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            
            {/* Card 1: Arena de Combate 60/40 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-xl transition-all duration-200 hover:border-indigo-400 dark:hover:border-indigo-500 group flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30 ring-1 ring-white/20 group-hover:scale-110 group-hover:shadow-blue-500/50 transition-all duration-300">
                    <Crosshair className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    Simulador 60/40
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    Arena de Combate & Modo Zen
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Treinamento cronometrado em alta velocidade com atalhos de teclado (<kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border">A</kbd> <kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border">B</kbd> <kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border">C</kbd> <kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border">F</kbd>), exposição de distratores e ranking de precisão.
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                  ⚡ 60s/questão
                </span>
                <button
                  onClick={() => onNavigateTab ? onNavigateTab('simulator') : onStartEdital()}
                  className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer"
                >
                  <span>Entrar na Arena</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>

            {/* Card 2: Analisador de Editais & Copiloto Jurídico */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-xl transition-all duration-200 hover:border-indigo-400 dark:hover:border-indigo-500 group flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-1 ring-white/20 group-hover:scale-110 group-hover:shadow-indigo-500/50 transition-all duration-300">
                    <ScrollText className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    Engenharia Reversa
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    Edital Verticalizado & Copiloto IA
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Extração automática de 100% dos tópicos com matriz de peso e relevância histórica. Chat conversacional dedicado para sanar qualquer dúvida sobre critérios e notas de corte.
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                  📜 PDF / Link Oficial
                </span>
                <button
                  onClick={onStartEdital}
                  className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  <span>Escanear Edital</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>

            {/* Card 3: Caderno de Erros & Revanche */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-xl transition-all duration-200 hover:border-rose-400 dark:hover:border-rose-500 group flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 via-rose-600 to-red-600 text-white flex items-center justify-center shadow-lg shadow-rose-500/30 ring-1 ring-white/20 group-hover:scale-110 group-hover:shadow-rose-500/50 transition-all duration-300">
                    <ShieldAlert className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                    Blindagem Ativa
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                    Caderno de Erros & Revanche
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Identifica a causa exata do seu tropeço (pegadinha semântica, prazo processual ou distrator). Modo Revanche aciona baterias repetidas até você atingir 100% de imunidade.
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                  🎯 Zero Erros Repetidos
                </span>
                <button
                  onClick={() => onNavigateTab ? onNavigateTab('mistakes') : onStartEdital()}
                  className="inline-flex items-center gap-1.5 text-xs font-black text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 transition-colors cursor-pointer"
                >
                  <span>Ver Caderno</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>

            {/* Card 4: Smart Vade Mecum & Lei Seca 80/20 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-xl transition-all duration-200 hover:border-amber-400 dark:hover:border-amber-500 group flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 via-amber-600 to-orange-600 text-white flex items-center justify-center shadow-lg shadow-amber-500/30 ring-1 ring-white/20 group-hover:scale-110 group-hover:shadow-amber-500/50 transition-all duration-300">
                    <Scale className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    Lei Seca 80/20
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    Smart Vade Mecum & Leis
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    CF/88, Código Penal, Processo Civil e Leis Administrativas com mapa de calor dos artigos mais cobrados pelas bancas e jurisprudência vinculante atualizada.
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                  ⚖️ Artigos Mais Cobrados
                </span>
                <button
                  onClick={() => onNavigateTab ? onNavigateTab('vademecum') : onStartEdital()}
                  className="inline-flex items-center gap-1.5 text-xs font-black text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <span>Abrir Vade Mecum</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>

            {/* Card 5: Discursivas & Redação IA */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-xl transition-all duration-200 hover:border-cyan-400 dark:hover:border-cyan-500 group flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 via-teal-600 to-emerald-600 text-white flex items-center justify-center shadow-lg shadow-cyan-500/30 ring-1 ring-white/20 group-hover:scale-110 group-hover:shadow-cyan-500/50 transition-all duration-300">
                    <Feather className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-cyan-50 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
                    Grade Oficial
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                    Discursivas & Redação IA
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Envie fotos ou digite suas redações e peças jurídicas. A IA corrige com os mesmos critérios oficiais da FGV/Cebraspe, fornecendo nota por quesito e sugestão de reescrita.
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                  ✍️ OAB & Concursos
                </span>
                <button
                  onClick={() => onStartDiscursivas ? onStartDiscursivas() : (onNavigateTab ? onNavigateTab('discursivas') : onStartEdital())}
                  className="inline-flex items-center gap-1.5 text-xs font-black text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors cursor-pointer"
                >
                  <span>Treinar Redação</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>

            {/* Card 6: Cockpit de Dados & Previsão TRI */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-xl transition-all duration-200 hover:border-emerald-400 dark:hover:border-emerald-500 group flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 ring-1 ring-white/20 group-hover:scale-110 group-hover:shadow-emerald-500/50 transition-all duration-300">
                    <Activity className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    Métricas & TRI
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    Cockpit de Métricas & 365 Dias
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Heatmap de constância diária estilo GitHub, radar de retenção por matéria e previsão de pontuação de corte para você romper com solidez a barreira dos 80% de acertos.
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                  📊 Heatmap 365d Ativo
                </span>
                <button
                  onClick={() => onNavigateTab ? onNavigateTab('dashboard') : onStartEdital()}
                  className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                >
                  <span>Ver Cockpit</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>

          </div>
        </div>

      </section>
    </div>
  );
};

