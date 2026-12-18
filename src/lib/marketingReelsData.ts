export interface ReadyReelScript {
  id: string;
  title: string;
  duration: string;
  targetBanca: string;
  hook0to3s: string;
  screenAction3to20s: string;
  turn20to28s: string;
  cta28to35s: string;
  teleprompterFullText: string;
  caption: string;
}

export const READY_REELS: ReadyReelScript[] = [
  {
    id: 'reel-chute-invisivel',
    title: 'O Chute em Casa que Te Reprova no Domingo',
    duration: '30s',
    targetBanca: 'Geral • Concursos & OAB',
    hook0to3s: '"Você acertou a questão ontem no simulado... mas foi no chute. E é aí que você reprova."',
    screenAction3to20s: 'Grave o Simulador Argus: risque 2 alternativas com a tesoura e marque a correta clicando em "Chute / Dúvida".',
    turn20to28s: 'Mostre o aviso automático: "Acerto no chute detectado → Cartão de revisão agendado para amanhã."',
    cta28to35s: '"Acertar chutando e não revisar é errar na prova. Teste 7 questões grátis da sua banca na bio."',
    teleprompterFullText:
      'Você acertou a questão ontem no simulado, mas foi no chute. Em qualquer banco comum, o sistema marca como assunto dominado e nunca mais te cobra aquilo. Chega no domingo da prova e você erra. Olha o que acontece no Argus quando eu marco que acertei na dúvida: sem nenhum clique extra, ele separa o artigo da lei e agenda minha revisão para amanhã. Quer ver onde estão seus pontos fracos reais? Faz o teste grátis de sete questões da sua banca no link da bio.',
    caption:
      'Quantas questões você acertou na dúvida essa semana e deixou passar sem revisar?\n\nTeste grátis 7 questões da sua banca na bio (@argus_edu).\n\n#concursopublico #concurseiro #oab #estudoparaconcurso',
  },
  {
    id: 'reel-cebraspe-cigarro',
    title: '79% dos Candidatos da PF e PRF Caem Nessa do Cebraspe',
    duration: '32s',
    targetBanca: 'Cebraspe (PF / PRF / INSS)',
    hook0to3s: '"Quase 8 em cada 10 candidatos da PF erram essa questão do Cebraspe tendo certeza absoluta."',
    screenAction3to20s: 'Grave o card interativo na página inicial do Argus (banca CEBRASPE, contrabando de cigarros). Marque "Certo".',
    turn20to28s: 'Mostre a explicação: "Descaminho admite insignificância, mas contrabando de cigarro protege a saúde pública — STF e STJ vedam!"',
    cta28to35s: '"Teste se você cairia nas outras 6 pegadinhas da sua banca no link grátis da bio."',
    teleprompterFullText:
      'Quase oito em cada dez candidatos da Polícia Federal erram essa questão do Cebraspe jurando que estão certos. Contrabando de cigarros em quantidade irrisória para consumo próprio admite princípio da insignificância? Muita gente lembra do descaminho e marca Certo. Errado! Contrabando de cigarro atinge a saúde pública, então o STF e o STJ proíbem insignificância. Quer ver quantas das sete pegadinhas da sua banca você acerta hoje? Clica no link grátis da bio.',
    caption:
      'Você marcaria Certo ou Errado nessa? Comenta aqui.\n\nTeste completo de 7 questões grátis na bio (@argus_edu).\n\n#policiafederal #prf #cebraspe #direitopenal #concursopublico',
  },
  {
    id: 'reel-vunesp-dias-uteis',
    title: 'A Troca de 1 Palavra da Vunesp que Derruba no TJ-SP',
    duration: '28s',
    targetBanca: 'Vunesp & FCC (TJ-SP / TRTs)',
    hook0to3s: '"Uma única palavra no CPC derruba metade dos candidatos de Escrevente do TJ-SP."',
    screenAction3to20s: 'Grave a questão da Vunesp no Argus sobre prazos em dias úteis (Art. 219 do CPC). Grife "prazos processuais".',
    turn20to28s: 'Mostre o comentário: "Dias úteis valem SOMENTE para prazos processuais. Prescrição e decadência são em dias corridos!"',
    cta28to35s: '"Comente VUNESP ou clique na bio para fazer 7 questões comentadas grátis."',
    teleprompterFullText:
      'Uma única palavra do CPC derruba metade dos candidatos do TJ São Paulo. Prazos no CPC contam em dias úteis para tudo, inclusive prescrição e decadência? Nunca! O artigo duzentos e dezenove, parágrafo único, diz que dias úteis valem somente para prazos processuais. Prazo material continua em dias corridos. No Argus você grifa o enunciado, corta as erradas e salva todo erro na revisão automática. Faz as sete questões grátis da Vunesp no link da bio.',
    caption:
      'Clássica do TJ-SP e TRTs! Dias úteis = SÓ prazos processuais (Art. 219, parágrafo único, CPC).\n\nTeste 7 questões grátis na bio (@argus_edu).\n\n#tjsp #vunesp #escreventetjsp #tribunais',
  },
  {
    id: 'reel-edital-horas',
    title: 'Pare de Estudar o Edital da Linha 1 até o Fim',
    duration: '34s',
    targetBanca: 'INSS, OAB, CNU e Bancos',
    hook0to3s: '"Se você estuda o edital na ordem do PDF, está desperdiçando metade do seu tempo."',
    screenAction3to20s: 'Grave a Calculadora de Horas na página inicial do Argus: escolha INSS 2026 ou OAB e ajuste para 4h/dia.',
    turn20to28s: 'Mostre como Seguridade Social ou Ética OAB concentram a maior fatia da nota.',
    cta28to35s: '"Simule grátis a divisão exata das suas horas por matéria no link da bio."',
    teleprompterFullText:
      'Se você estuda o edital da linha um até a última, está estudando igual a quem bate na trave por dois pontos. No INSS, Seguridade Social sozinha decide mais da metade da prova. Na OAB, Ética entrega vinte por cento da aprovação. Olha essa ferramenta gratuita do Argus: você escolhe seu concurso, coloca quantas horas tem por dia e vê na hora quantas horas dedicar a cada matéria. Testa grátis agora no link da bio.',
    caption:
      'Simule grátis a divisão ideal de horas do seu concurso no link da bio (@argus_edu).\n\n#cronogramadeestudos #inss #oab1fase #concurseiros',
  },
];
