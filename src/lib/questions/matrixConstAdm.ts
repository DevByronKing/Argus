export interface StatutoryRuleSeed {
  key: string;
  subjectName: string;
  topicName: string;
  citation: string;
  trueRule: string;
  falseRule: string;
  distractors: readonly [string, string, string, string];
  trap: string;
  explanation: string;
}

export const MATRIX_CONST_ADM: StatutoryRuleSeed[] = [
  {
    key: 'cf-domicilio-art5xi',
    subjectName: 'Direito Constitucional',
    topicName: 'Inviolabilidade de Domicílio',
    citation: 'Art. 5º, XI, CF/88 e Tema 280/STF',
    trueRule: 'A casa é asilo inviolável, só admitindo ingresso sem consentimento em flagrante delito, desastre, socorro ou, durante o dia, por ordem judicial.',
    falseRule: 'Por ordem judicial fundamentada, o mandado de busca domiciliar pode ser cumprido tanto de dia quanto à noite, mesmo sem flagrante delito.',
    distractors: [
      'Permite-se cumprir mandado judicial de busca domiciliar à noite em crimes hediondos.',
      'Autoriza-se entrada forçada por mandado expedido diretamente pelo delegado ou Ministério Público.',
      'Basta denúncia anônima isolada, sem fundadas razões, para ingresso policial em suposto flagrante.',
      'Restringe-se a proteção constitucional da casa apenas à moradia própria e definitiva.',
    ],
    trap: 'Troca de período (dia vs. noite) para ordem judicial e dispensa de fundadas razões.',
    explanation: 'Pelo art. 5º, XI, da CF/88, ordem judicial só se cumpre durante o dia; à noite apenas em flagrante (com fundadas razões, Tema 280/STF), desastre ou socorro.',
  },
  {
    key: 'cf-sigilo-tel-art5xii',
    subjectName: 'Direito Constitucional',
    topicName: 'Interceptação Telefônica',
    citation: 'Art. 5º, XII, CF/88 e Lei 9.296/1996',
    trueRule: 'A interceptação das comunicações telefônicas exige ordem judicial e restringe-se à investigação criminal ou instrução processual penal.',
    falseRule: 'Comissões Parlamentares de Inquérito podem decretar diretamente a interceptação de conversas telefônicas sem ordem judicial.',
    distractors: [
      'Admite-se interceptação telefônica decretada em processo administrativo disciplinar ou ação cível.',
      'Podem as CPIs determinar diretamente a escuta telefônica em tempo real de investigados.',
      'Autoriza-se o Ministério Público a iniciar escuta telefônica comunicando o juiz em 24 horas.',
      'Permite-se utilizar interceptação telefônica em execuções fiscais de grande valor tributário.',
    ],
    trap: 'Confundir quebra de registros telefônicos pretéritos (CPI pode) com escuta telefônica (só juiz criminal).',
    explanation: 'A interceptação telefônica exige ordem judicial e finalidade exclusivamente criminal (art. 5º, XII, CF/88); CPIs quebram dados bancários/registros, nunca escuta.',
  },
  {
    key: 'cf-associacao-art5xix',
    subjectName: 'Direito Constitucional',
    topicName: 'Liberdade de Associação',
    citation: 'Art. 5º, XVIII e XIX, CF/88',
    trueRule: 'A suspensão das atividades associativas exige decisão judicial, mas a dissolução compulsória só pode ocorrer por decisão judicial transitada em julgado.',
    falseRule: 'Tanto a suspensão cautelar de atividades quanto a dissolução compulsória de associação exigem trânsito em julgado.',
    distractors: [
      'Exige-se trânsito em julgado também para a simples suspensão provisória das atividades da associação.',
      'Admite-se a dissolução compulsória de associação por decisão judicial liminar antes do trânsito em julgado.',
      'Pode o Ministro da Justiça dissolver administrativamente associação que pratique ilícito civil.',
      'Depende a criação de associações civis de prévia licença do Poder Executivo estadual.',
    ],
    trap: 'Inverter suspensão (qualquer decisão judicial) com dissolução compulsória (exige trânsito em julgado).',
    explanation: 'Pelo art. 5º, XIX, da CF/88, suspender atividades requer decisão judicial (inclusive liminar), mas dissolver compulsoriamente exige trânsito em julgado.',
  },
  {
    key: 'cf-imprescritiveis-racao',
    subjectName: 'Direito Constitucional',
    topicName: 'Crimes Imprescritíveis na CF/88',
    citation: 'Art. 5º, XLII, XLIII e XLIV, CF/88',
    trueRule: 'Na Constituição Federal, são imprescritíveis e inafiançáveis o racismo e a ação de grupos armados contra a ordem constitucional e o Estado Democrático.',
    falseRule: 'A tortura, o tráfico de drogas, o terrorismo e os crimes hediondos são definidos pela Constituição como crimes imprescritíveis.',
    distractors: [
      'Classificam-se tortura, terrorismo e crimes hediondos como delitos imprescritíveis na Constituição.',
      'Admite-se fiança fixada pela autoridade policial no crime de racismo com pena inferior a quatro anos.',
      'Inclui-se o tráfico internacional de entorpecentes no rol constitucional taxativo de crimes imprescritíveis.',
      'Torna-se imprescritível todo crime doloso praticado contra a Administração Pública federal.',
    ],
    trap: 'Atribuir imprescritibilidade a hediondos/tortura/tráfico/terrorismo (inafiançáveis, mas prescrevem).',
    explanation: 'Apenas racismo (inclusive injúria racial, STF) e ação de grupos armados contra o Estado Democrático são imprescritíveis na CF/88 (art. 5º, XLII e XLIV).',
  },
  {
    key: 'cf-cargos-natos-art12',
    subjectName: 'Direito Constitucional',
    topicName: 'Cargos Privativos de Brasileiro Nato',
    citation: 'Art. 12, § 3º, CF/88',
    trueRule: 'São privativos de brasileiro nato Presidente e Vice da República, Presidentes da Câmara e do Senado, Ministros do STF, diplomatas, oficiais das Forças Armadas e Ministro da Defesa.',
    falseRule: 'Os cargos de Ministro do STJ, Procurador-Geral da República e Ministro das Relações Exteriores são privativos de brasileiros natos.',
    distractors: [
      'Incluem-se Ministros do STJ, Procurador-Geral da República e Ministro das Relações Exteriores como privativos de natos.',
      'Exige-se nacionalidade originária para todos os Senadores e Governadores de Estado.',
      'Veda-se a brasileiros naturalizados ocupar qualquer Ministério de Estado do Poder Executivo.',
      'Restringe-se a brasileiros natos o ingresso como praça das Polícias Militares estaduais.',
    ],
    trap: 'Incluir Ministro das Relações Exteriores, Ministro do STJ ou Senador comum no rol taxativo do art. 12, § 3º.',
    explanation: 'No art. 12, § 3º, da CF/88 (MP3.COM), entre Ministros de Estado apenas o da Defesa é privativo de nato; nos Tribunais, apenas o STF.',
  },
  {
    key: 'cf-teto-acumulacao-art37xi',
    subjectName: 'Direito Constitucional',
    topicName: 'Teto Remuneratório na Acumulação Lícita',
    citation: 'Art. 37, XI e § 11, CF/88 e Tema 377/STF',
    trueRule: 'Nas acumulações constitucionais lícitas de cargos públicos, o teto remuneratório incide isoladamente sobre cada vínculo, excluídas as parcelas indenizatórias.',
    falseRule: 'Na acumulação lícita de dois cargos de professor ou médico, aplica-se o corte do teto constitucional sobre a soma bruta das duas remunerações.',
    distractors: [
      'Aplica-se o abate-teto sobre o somatório global dos dois cargos acumulados licitamente.',
      'Incluem-se diárias, ajuda de custo e demais verbas indenizatórias no cálculo do teto remuneratório.',
      'Adota-se nos Municípios o subsídio dos Vereadores como teto único para servidores do Executivo.',
      'Submetem-se todas as estatais não dependentes do erário automaticamente ao teto constitucional.',
    ],
    trap: 'Somar remunerações de vínculos licitamente acumuláveis (Tema 377/STF) ou computar verbas indenizatórias.',
    explanation: 'O STF (Temas 377 e 384) fixou que o teto incide em cada cargo isoladamente nos casos de acumulação lícita, sem computar verbas indenizatórias.',
  },
  {
    key: 'adm-improbidade-lei14230',
    subjectName: 'Direito Administrativo',
    topicName: 'Improbidade Administrativa Pós-Lei 14.230/2021',
    citation: 'Arts. 1º, 11 e 23 da Lei 8.429/1992 (Lei 14.230/2021)',
    trueRule: 'Com a Lei nº 14.230/2021, todo ato de improbidade exige dolo específico, o rol de atos contra princípios (art. 11) é taxativo e a prescrição é de oito anos contados do fato.',
    falseRule: 'A improbidade por lesão ao erário continua admitindo modalidade culposa e o rol do art. 11 permanece meramente exemplificativo.',
    distractors: [
      'Subsiste a improbidade culposa nos atos que causam prejuízo financeiro ao erário público.',
      'Mantém-se exemplificativo o elenco de atos atentatórios aos princípios administrativos no art. 11.',
      'Presume-se o dolo pelo simples exercício do cargo ou divergência interpretativa da lei.',
      'Conta-se a prescrição de cinco anos apenas a partir do encerramento do mandato eletivo.',
    ],
    trap: 'Aplicar regras revogadas de antes de 2021 (culpa no art. 10, rol exemplificativo no art. 11 e prescrição de 5 anos).',
    explanation: 'A Lei 14.230/2021 aboliu a culpa na LIA, exigiu dolo específico, tornou taxativo o art. 11 e unificou a prescrição em 8 anos a partir do fato.',
  },
  {
    key: 'adm-licitacoes-lei14133',
    subjectName: 'Direito Administrativo',
    topicName: 'Modalidades e Contratação Direta na Lei 14.133/2021',
    citation: 'Arts. 28, 74 e 75 da Lei 14.133/2021',
    trueRule: 'São modalidades da Lei nº 14.133/2021 pregão, concorrência, concurso, leilão e diálogo competitivo (definidas pela natureza do objeto, nunca pelo valor), sendo taxativo o rol de dispensa e exemplificativo o de inexigibilidade.',
    falseRule: 'A Lei nº 14.133/2021 manteve tomada de preços e convite para pequenos valores e permite inexigibilidade para serviços de publicidade.',
    distractors: [
      'Continuam válidas tomada de preços e convite para obras municipais de pequeno valor estimado.',
      'Escolhe-se entre pregão e concorrência de acordo com o teto financeiro do orçamento.',
      'Admite-se contratação direta por inexigibilidade para serviços de publicidade e divulgação.',
      'Classificam-se credenciamento e registro de preços como modalidades licitatórias autônomas.',
    ],
    trap: 'Cair em tomada de preços/convite (extintos) ou achar que inexigibilidade cabe em publicidade (vedado pelo art. 74, III).',
    explanation: 'A Lei 14.133/2021 extinguiu convite/tomada de preços/RDC, fixou 5 modalidades pelo objeto (art. 28), vedou inexigibilidade para publicidade e tornou taxativa a dispensa.',
  },
];
