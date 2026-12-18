import { FGV_CAROUSEL } from './marketingCarouselsExtraA';
import { CEBRASPE_CAROUSEL } from './marketingCarouselsExtraB';
import { FCC_CAROUSEL } from './marketingCarouselsExtraC';

export type CarouselSlideKind = 'cover' | 'trap' | 'comparison' | 'features' | 'cta';

export interface CarouselSlideData {
  slideNumber: number;
  kind?: CarouselSlideKind;
  tag: string;
  headline?: string;
  body: string;
  highlightBox?: string;
  alertBadge?: string;
  examQuote?: string;
  trapTitle?: string;
  legalBase?: string;
  leftCompare?: { title: string; metric: string; sub: string };
  rightCompare?: { title: string; metric: string; sub: string };
  bullets?: string[];
  ctaButton?: string;
  saveHint?: string;
}

export interface ReadyCarousel {
  id: string;
  title: string;
  targetAudience: string;
  caption: string;
  slides: CarouselSlideData[];
}

export const READY_CAROUSELS: ReadyCarousel[] = [
  {
    id: 'tjsp-vunesp',
    title: 'TJ-SP (Banca Vunesp): 4 Pegadinhas que Eliminam 80% dos Candidatos',
    targetAudience: 'TJ-SP Escrevente, PC-SP e Tribunais Estaduais',
    caption:
      'A Vunesp não elimina quem não estudou — ela elimina quem cai na troca de 1 única palavra da letra da lei.\n\nSalve na bandeirinha para revisar na semana da prova!\n\nComente "TJSP" ou clique no link da bio (@argus_edu) para fazer gratuitamente o teste de 7 questões da Vunesp com ferramentas reais de prova na tela.\n\n#tjsp #escreventetjsp #vunesp #concursotjsp #concursopublico #tribunais',
    slides: [
      { slideNumber: 1, kind: 'cover', tag: 'TJ-SP • BANCA VUNESP', headline: '4 PEGADINHAS DA VUNESP QUE ELIMINAM 80% NO TJ-SP', body: 'Veja se você acertaria as 4 antes do domingo da prova →', alertBadge: 'ALERTA DE PROVA' },
      { slideNumber: 2, kind: 'trap', tag: '02/08 • PEGADINHA 1 • DIREITO PENAL', examQuote: '"No crime de peculato-furto, o funcionário público tem a posse do bem subtraído."', trapTitle: 'A ARMADILHA DA BANCA:', body: 'Se tem a posse lícita anterior, é peculato-apropriação! No peculato-furto ele NÃO tem a posse, mas se vale da facilidade do cargo para subtrair.', legalBase: 'Art. 312, § 1º, CP: "...embora não tendo a posse do dinheiro, valor ou bem, o subtrai, ou concorre para que seja subtraído..."' },
      { slideNumber: 3, kind: 'trap', tag: '03/08 • PEGADINHA 2 • DIREITO ADMINISTRATIVO', examQuote: '"Qualquer conduta que viole princípios configura improbidade culposa se houver negligência."', trapTitle: 'A ARMADILHA DA BANCA:', body: 'Não existe mais improbidade culposa desde 2021! A lei exige dolo específico (vontade livre e consciente) e o rol do art. 11 é taxativo.', legalBase: 'Lei 8.429/92 (Lei 14.230/21), Art. 1º, § 1º: "...consideram-se atos de improbidade as condutas dolosas..."' },
      { slideNumber: 4, kind: 'trap', tag: '04/08 • PEGADINHA 3 • PROCESSO CIVIL', examQuote: '"O prazo para interpor qualquer recurso no CPC é de 15 dias, inclusive os embargos de declaração."', trapTitle: 'A ARMADILHA DA BANCA:', body: 'A Vunesp adora trocar "exceto" por "inclusive". Recursos cíveis têm 15 dias úteis, EXCETO os embargos de declaração (5 dias úteis)!', legalBase: 'Art. 1.003, § 5º, CPC: "Excetuados os embargos de declaração, o prazo para interpor os recursos e para responder-lhes é de 15 dias."' },
      { slideNumber: 5, kind: 'trap', tag: '05/08 • PEGADINHA 4 • DIREITO CONSTITUCIONAL', examQuote: '"O Habeas Data pode ser impetrado para retificar dados de terceiros se houver parentesco."', trapTitle: 'A ARMADILHA DA BANCA:', body: 'O Habeas Data é estritamente personalíssimo! Serve apenas para dados da própria pessoa impetrante. Para terceiros, cabe Mandado de Segurança.', legalBase: 'Art. 5º, LXXII, "a", CF/88: "...conhecimento de informações relativas à pessoa do impetrante..."' },
      { slideNumber: 6, kind: 'comparison', tag: '06/08 • A VIRADA DE CHAVE', headline: 'Por que você continua caindo nelas?', body: 'Só ler o gabarito no PDF não impede o esquecimento. Sem treinar o olhar para a troca de palavras, a memória apaga a regra em 21 dias e você cai no mesmo truque na prova.', leftCompare: { title: 'Ler apenas o PDF', metric: '60% acertos', sub: '(esquece rápido)' }, rightCompare: { title: 'Treino Ativo Argus', metric: '85%+ acertos', sub: '(revisão ativa)' } },
      { slideNumber: 7, kind: 'features', tag: '07/08 • COMO O ARGUS RESOLVE', headline: 'O Argus desarma a banca antes da prova', body: 'Ferramentas reais para ganhar pontos líquidos:', bullets: ['Tesoura para riscar alternativas + grifar enunciado na tela', 'Botão Certeza vs. Chute: agenda revisão automaticamente se errar ou chutar', 'Edital organizado pelo que realmente vale mais pontos', '2.600+ questões oficiais comentadas das 8 maiores bancas'] },
      { slideNumber: 8, kind: 'cta', tag: '08/08 • COMECE AGORA', headline: 'Quer ver se você acertaria a banca?', body: 'Comente "TJSP" para receber no Direct o teste gratuito de 7 questões com ferramentas de prova na tela.', ctaButton: 'Teste Grátis no Link da Bio →', saveHint: 'Salve na bandeirinha para revisar ↘' },
    ],
  },
  FGV_CAROUSEL,
  CEBRASPE_CAROUSEL,
  FCC_CAROUSEL,
];
