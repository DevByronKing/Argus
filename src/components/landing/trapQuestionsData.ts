export interface TrapQuestion {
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

export const BANCAS_ORDER = [
  'CEBRASPE',
  'FGV',
  'FCC',
  'VUNESP',
  'CESGRANRIO',
  'IBFC',
  'INSTITUTO AOCP',
  'QUADRIX',
] as const;
export type TrapBanca = (typeof BANCAS_ORDER)[number];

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
