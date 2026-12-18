'use client';

import React, { useState } from 'react';
import { 
  Crown, 
  Zap, 
  Check, 
  X, 
  Sparkles, 
  ShieldCheck, 
  HelpCircle, 
  ArrowRight, 
  CheckCircle2, 
  Lock, 
  CreditCard,
  ChevronDown,
  Gift,
  Flame,
  QrCode
} from 'lucide-react';
import { SubscriptionPlan } from '@/lib/types';
import { INITIAL_EXAMS } from '@/lib/examsCatalog';
import { PlanIcon } from './pricing/PlanIcon';

interface PricingPlansTabProps {
  currentPlan: SubscriptionPlan;
  onSelectPlanForCheckout: (plan: SubscriptionPlan) => void;
  showToast: (msg: string) => void;
}

export const PricingPlansTab: React.FC<PricingPlansTabProps> = ({
  currentPlan,
  onSelectPlanForCheckout,
  showToast
}) => {
  const [isAnnual, setIsAnnual] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [selectedTabExam, setSelectedTabExam] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('argus_target_exam');
      if (saved && INITIAL_EXAMS.some((e) => e.title === saved)) return saved;
    }
    return INITIAL_EXAMS[0]?.title || 'INSS - Técnico do Seguro Social';
  });

  const groupedExams = React.useMemo(() => ({
    publicado: INITIAL_EXAMS.filter((e) => e.status === 'publicado'),
    confirmado: INITIAL_EXAMS.filter((e) => e.status === 'confirmado'),
    previsto: INITIAL_EXAMS.filter((e) => e.status === 'previsto' || !e.status),
    rumor: INITIAL_EXAMS.filter((e) => e.status === 'rumor'),
  }), []);

  const plans = [
    {
      id: 'lancamento' as SubscriptionPlan,
      name: 'Passe Edital Único',
      badge: '1 Concurso • Até 180 dias',
      badgeColor: 'bg-orange-500/20 text-orange-600 dark:text-orange-300 border-orange-500/30',
      priceMonthly: 97.00,
      priceAnnualPerMonth: 97.00,
      description: 'Pagamento único focado em 1 concurso à sua escolha (válido até a prova ou por até 180 dias).',
      features: [
        '1 Concurso Exclusivo com Edital Focado (até 180 dias)',
        '2.400+ Questões Selecionadas de Alta Cobrança (8 Bancas)',
        'Explicação na Hora do Motivo do Erro com Base na Lei',
        'Edital Organizado por Peso & Divisão de Horas',
        'Caderno de Erros & Cartões de Revisão Automáticos',
        'Leis e Artigos Mais Cobrados com Leitura em Áudio',
        'Sem mensalidade ou renovação automática'
      ],
      notIncluded: [
        'Troca ilimitada de editais',
        'Correção de Peças OAB & Discursivas com espelho',
        'Simulador de Prova Oral (Voz + IA)'
      ],
      ctaText: 'Garantir Passe por R$ 97',
      isPopular: false
    },
    {
      id: 'pro' as SubscriptionPlan,
      name: 'Plano PRO',
      badge: 'Mais Escolhido',
      badgeColor: 'bg-blue-500/20 text-blue-600 dark:text-blue-300 border-blue-500/30',
      priceMonthly: 99.00,
      priceAnnualPerMonth: 49.00,
      description: 'Para o concurseiro que quer consistência, vários editais e revisões ilimitadas.',
      features: [
        'Explicações de Erros Ilimitadas em Todas as Matérias',
        'Editais Ilimitados em todo o Brasil simultaneamente',
        '2.400+ Questões Selecionadas de Alta Cobrança (8 Bancas)',
        'Caderno de Erros & Cartões de Revisão Automáticos',
        'Exportação de Cronogramas em PDF',
        'Radar Completo de Concursos Abertos e Previstos',
        'Leis e Artigos Mais Cobrados com Leitura em Áudio',
        'Suporte Prioritário por E-mail'
      ],
      notIncluded: [
        'Mapa Completo dos 8 Tipos de Pegadinhas da Banca',
        'Correção Regular de Peças OAB e Redações',
        'Simulador de Prova Oral (Voz + IA)',
        'Suporte Prioritário via WhatsApp'
      ],
      ctaText: 'Assinar Plano PRO',
      isPopular: true
    },
    {
      id: 'elite' as SubscriptionPlan,
      name: 'ELITE VIP',
      badge: 'Alta Performance',
      badgeColor: 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/30',
      priceMonthly: 189.00,
      priceAnnualPerMonth: 89.00,
      description: 'Para quem busca aprovação em carreiras fiscais, policiais, tribunais e OAB (1ª e 2ª Fase).',
      features: [
        'Tudo do Plano PRO liberado sem restrições',
        'Mapa Completo de Pegadinhas por Banca Examinadora',
        '10 Correções de Peças OAB & Redações / mês',
        'Editais Simultâneos Ilimitados',
        '2.400+ Questões Selecionadas + Filtros por Tipo de Armadilha',
        'Leis e Artigos Quentes com Leitura em Áudio',
        'Análise Profunda Linha a Linha nas Discursivas',
        'Suporte Prioritário VIP no WhatsApp'
      ],
      notIncluded: [
        'Simulador de Prova Oral (Voz + IA)',
        'Acesso Perpétuo Vitalício'
      ],
      ctaText: 'Assinar Plano ELITE',
      isPopular: false
    },
    {
      id: 'black' as SubscriptionPlan,
      name: 'BLACK VITALÍCIO',
      badge: '👑 Acesso Até a Posse',
      badgeColor: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black border-amber-400/50',
      priceMonthly: 197.00,
      priceAnnualPerMonth: 124.75, // 1.497 / 12 = 124.75
      description: 'Pague uma única vez e tenha acesso perpétuo irrestrito até ser nomeado no Diário Oficial.',
      features: [
        'Acesso Perpétuo Vitalício (Sem mensalidades)',
        'Correções ILIMITADAS de Peças OAB & Redações',
        'Simulador Cognitivo de Prova Oral (Voz + IA)',
        'Questões Inéditas geradas por IA da Banca',
        'Importação Custom de Qualquer PDF de Edital',
        'Vade Mecum com Leitura em Áudio (Artigos Quentes)',
        'Painel de Retenção SM-2, Heatmap & Psicometria TRI',
        'Animal Guardião Mítico: Fênix Dourada 🔥',
        'Canal Prioritário VIP no WhatsApp & Suporte Direto'
      ],
      notIncluded: [],
      ctaText: 'Garantir Acesso Vitalício Black',
      isPopular: false,
      isBlack: true
    }
  ];

  // Matriz Comparativa Detalhada com os 4 Planos
  const comparisonMatrix = [
    {
      category: 'Inteligência Artificial & Diagnóstico',
      items: [
        { name: 'Diagnósticos Cognitivos de Erros', aspirante: '7 na sua banca', pro: 'Ilimitado (Flash 3.8)', elite: 'Ilimitado (4 Hydrogen)', black: 'Ilimitado Prioritário' },
        { name: 'Classificação de Tipo de Erro (4 tipos)', aspirante: 'Automática', pro: 'Completa', elite: 'Avançada + TRI', black: 'Deep Thinking' },
        { name: 'Motor de IA Cognitivo', aspirante: 'Argus Cache Engine', pro: 'Argus Flash • Gemini 3.8 Flash', elite: 'Argus Neural • Gemini 4 Hydrogen', black: 'Argus Neural • Gemini 4 Hydrogen' },
        { name: 'Blindagem Automática (Revanche + SM-2)', aspirante: true, pro: true, elite: true, black: true },
        { name: 'Simulador de Prova Oral (Voz + IA)', aspirante: false, pro: false, elite: false, black: true }
      ]
    },
    {
      category: 'Editais & Planejamento de Estudos',
      items: [
        { name: 'Editais Verticalizados Simultâneos', aspirante: '1 Edital', pro: 'Ilimitados', elite: 'Ilimitados', black: 'Ilimitados + Custom PDF' },
        { name: 'Matriz de Relevância e Pesos da Banca', aspirante: true, pro: true, elite: true, black: true },
        { name: 'Ciclo de Estudos Adaptativo Meirelles', aspirante: 'Básico', pro: 'Dinâmico', elite: 'Personalizado', black: 'Personalizado + Meta' },
        { name: 'Exportação de Cronograma em PDF', aspirante: false, pro: true, elite: true, black: true }
      ]
    },
    {
      category: 'Questões & Revisão de Erros',
      items: [
        { name: 'Acervo Selecionado de Alta Cobrança', aspirante: '7 na sua banca', pro: '2.400+ (8 Bancas + Expansão)', elite: '2.400+ + Filtro de Pegadinhas', black: '2.400+ + Gerador Ilimitado' },
        { name: 'Caderno de Erros e Revisão Programada', aspirante: 'Degustação', pro: 'Completo Ativo', elite: 'Completo + Armadilhas', black: 'Completo + Evolução Anual' },
        { name: 'Filtros por Banca, Disciplina e Ano', aspirante: true, pro: true, elite: true, black: true },
        { name: 'Leis e Artigos Mais Cobrados', aspirante: '3 consultas/dia', pro: 'Completo + Áudio', elite: 'Completo + Áudio', black: 'Completo + Leitura Áudio' }
      ]
    },
    {
      category: 'Discursivas, OAB & Padrões da Banca',
      items: [
        { name: 'Mapa dos 8 Tipos de Pegadinhas da Banca', aspirante: false, pro: false, elite: true, black: true },
        { name: 'Correção de Peças OAB & Redações', aspirante: false, pro: false, elite: '10 correções / mês', black: 'Ilimitadas (Até a Posse)' },
        { name: 'Espelho Oficial de Critérios da Banca', aspirante: false, pro: false, elite: true, black: true }
      ]
    },
    {
      category: 'Suporte & Benefícios Exclusivos',
      items: [
        { name: 'Garantia Incondicional de 7 Dias (CDC)', aspirante: '-', pro: true, elite: true, black: true },
        { name: 'Canal de Atendimento ao Aluno', aspirante: 'FAQ / Plataforma', pro: 'E-mail Prioritário', elite: 'WhatsApp VIP', black: 'WhatsApp VIP + Suporte Direto' },
        { name: 'Animal Guardião Exclusivo', aspirante: '6 Guardiões', pro: 'Todos os 6', elite: 'Todos os 6', black: 'Fênix Dourada Mítica 🔥' },
        { name: 'Vigência do Acesso', aspirante: 'Bateria 7 questões', pro: 'Mensal / Anual', elite: 'Mensal / Anual', black: 'Vitalício (Até a Posse)' }
      ]
    }
  ];

  const faqs = [
    {
      q: 'Como funciona a garantia incondicional de 7 dias?',
      a: 'Conforme o Artigo 49 do Código de Defesa do Consumidor (CDC), você pode assinar qualquer plano pago do Argus e testar todos os recursos por até 7 dias corridos. Se achar que a plataforma não acelerou seus estudos, basta solicitar o reembolso e devolvemos 100% do seu dinheiro sem burocracia.'
    },
    {
      q: 'Posso cancelar minha assinatura a qualquer momento?',
      a: 'Sim! Não cobramos fidelidade ou multas de rescisão. Você pode cancelar a renovação com 1 clique diretamente na aba "Minha Assinatura" ou pelo nosso suporte.'
    },
    {
      q: 'Quais as formas de pagamento disponíveis?',
      a: 'Aceitamos Pix Instantâneo (com liberação imediata da conta em 5 segundos) e Cartão de Crédito com parcelamento em até 12x através da instituição de pagamento segura Asaas.'
    },
    {
      q: 'Como o plano anual me faz economizar?',
      a: 'Na cobrança anual, você ganha 30% de desconto real no valor total das mensalidades, economizando até R$ 240,00 por ano e garantindo acesso contínuo durante toda a sua preparação até a posse.'
    },
    {
      q: 'A IA substitui a leitura da lei seca ou livros?',
      a: 'Não! O Argus funciona como um copiloto e potencializador. Ele aponta exatamente quais artigos da lei seca possuem 80% de incidência nas provas e disseca os conceitos que você errou, eliminando perda de tempo com leituras inúteis.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12 animate-fadeIn">
      
      {/* Header com Toggle Anual / Mensal */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Planos Transparentes Sem Pegadinhas</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Invista na Sua <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-blue-400 dark:to-cyan-400">Aprovação Definitiva</span>
        </h1>

        <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">
          Escolha o plano ideal para o seu momento de estudos. Cancele a qualquer momento ou receba 100% de reembolso nos primeiros 7 dias.
        </p>

        {/* Toggle de Faturamento */}
        <div className="inline-flex items-center gap-3 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 mt-4">
          <button
            type="button"
            onClick={() => setIsAnnual(false)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              !isAnnual
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Cobrança Mensal
          </button>

          <button
            type="button"
            onClick={() => setIsAnnual(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              isAnnual
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Cobrança Anual</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-amber-400 !text-slate-950 uppercase">
              51% OFF
            </span>
          </button>
        </div>
      </div>

      {/* BANNER VIP DE LANÇAMENTO: OFERTA FECHADA R$ 97 */}
      <div className="preserve-dark relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-orange-600 via-amber-600 to-rose-600 text-white shadow-xl shadow-orange-500/20 border border-orange-400/30">
        <div className="absolute -right-10 -bottom-10 w-52 h-52 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-black tracking-wider uppercase flex items-center gap-1.5 shadow-sm">
                <Flame className="w-3.5 h-3.5 fill-current text-yellow-300" />
                Lote 1 • Acesso Fundador
              </span>
              <span className="text-xs text-yellow-200 font-extrabold bg-black/20 px-2.5 py-0.5 rounded-full">
                Condição de Lançamento
              </span>
            </div>
            <div className="flex items-start gap-3.5">
              <PlanIcon plan="lancamento" size="lg" className="mt-0.5" />
              <div className="min-w-0 space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  Oferta de Lançamento: Passe Edital Único
                </h2>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-white/20 text-yellow-200 text-[10px] font-black uppercase tracking-wider">
                    🎯 1 Edital à Sua Escolha • Até 180 dias • Sem Mensalidade
                  </span>
                </div>
              </div>
            </div>
            <p className="text-orange-100 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Pague uma única vez <strong className="text-white">R$ 97,00</strong> e tenha preparação cirúrgica focada no concurso que você escolher até a data da prova (limite de até 180 dias). Sem mensalidade e sem renovação automática.
            </p>
            {/* Seletor Menu Suspenso de Concurso */}
            <div className="pt-1 space-y-1.5 max-w-xl">
              <label htmlFor="pricing-pass-exam-select" className="text-[11px] font-bold text-orange-100 uppercase tracking-wide block">
                Selecione o concurso exclusivo do seu Passe de R$ 97:
              </label>
              <div className="relative">
                <select
                  id="pricing-pass-exam-select"
                  value={selectedTabExam}
                  onChange={(e) => {
                    setSelectedTabExam(e.target.value);
                    try { localStorage.setItem('argus_target_exam', e.target.value); } catch {}
                  }}
                  aria-label="Selecione o concurso para o Passe de R$ 97"
                  className="w-full min-h-[44px] appearance-none pl-3 pr-8 py-2.5 rounded-xl bg-white text-slate-900 font-extrabold text-base sm:text-xs shadow-md border-2 border-yellow-300 focus:outline-none focus:ring-2 focus:ring-white cursor-pointer"
                >
                  <optgroup label="🟢 Editais Abertos / Publicados">
                    {groupedExams.publicado.map((exam) => (
                      <option key={exam.id} value={exam.title}>
                        {exam.title} ({exam.banca})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="🔵 Concursos Confirmados & Autorizados">
                    {groupedExams.confirmado.map((exam) => (
                      <option key={exam.id} value={exam.title}>
                        {exam.title} ({exam.banca})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="🟡 Concursos Previstos 2026">
                    {groupedExams.previsto.map((exam) => (
                      <option key={exam.id} value={exam.title}>
                        {exam.title} ({exam.banca})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="🟣 Rumores Quentes & Comissões">
                    {groupedExams.rumor.map((exam) => (
                      <option key={exam.id} value={exam.title}>
                        {exam.title} ({exam.banca})
                      </option>
                    ))}
                  </optgroup>
                </select>
                <ChevronDown className="w-4 h-4 text-orange-700 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <p className="text-[11px] text-orange-100/90 flex items-center gap-1 font-medium">
                <Lock className="w-3 h-3 text-yellow-300 shrink-0" />
                <span>Vinculado exclusivamente a este edital. Para todos os editais, escolha o Plano PRO, ELITE ou BLACK.</span>
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold pt-1 text-orange-100">
              <span>✓ Acesso imediato via Pix ou Cartão • Garantia incondicional de 7 dias</span>
            </div>
          </div>

          <div className="text-left lg:text-right shrink-0 space-y-3 pt-2 lg:pt-0">
            <div>
              <p className="text-xs uppercase font-extrabold tracking-wider text-orange-200">Pagamento Único • Sem Mensalidades</p>
              <div className="flex items-baseline lg:justify-end gap-1">
                <span className="text-4xl sm:text-5xl font-black text-white">R$ 97,00</span>
                <span className="text-xs font-bold text-orange-200">/ dose única</span>
              </div>
              <p className="text-xs text-orange-100 font-bold flex items-center lg:justify-end gap-2 mt-1">
                <span className="inline-flex items-center gap-1 bg-black/25 px-2 py-0.5 rounded-md"><QrCode className="w-3 h-3 text-emerald-300" /> Pix Imediato</span>
                <span className="inline-flex items-center gap-1 bg-black/25 px-2 py-0.5 rounded-md"><CreditCard className="w-3 h-3 text-yellow-300" /> Cartão</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                try { localStorage.setItem('argus_target_exam', selectedTabExam); } catch {}
                onSelectPlanForCheckout('lancamento');
              }}
              style={{ backgroundColor: '#ffffff', color: '#ea580c' }}
              className="w-full lg:w-auto px-8 py-3.5 rounded-2xl bg-white text-orange-600 hover:bg-orange-50 font-black text-sm tracking-wide shadow-xl shadow-black/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span style={{ color: '#ea580c' }} className="text-orange-600">
                Garantir Passe ({selectedTabExam.split(' - ')[0]}) por R$ 97
              </span>
              <ArrowRight className="w-4 h-4 shrink-0 text-orange-600" style={{ color: '#ea580c' }} />
            </button>
          </div>
        </div>
      </div>

      {/* Grid de Cards de Planos */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
        {plans.map((p) => {
          const isBlack = p.id === 'black';
          const price = isAnnual ? p.priceAnnualPerMonth : p.priceMonthly;
          const isCurrent = currentPlan === p.id;
          return (
            <div
              key={p.id}
              className={`rounded-3xl p-6 border transition-all flex flex-col justify-between relative ${
                isBlack
                  ? 'bg-gradient-to-b from-slate-900 via-slate-950 to-amber-950/40 border-2 border-amber-400 ring-2 ring-amber-400/20 shadow-2xl text-white preserve-dark'
                  : p.isPopular
                  ? 'bg-white dark:bg-dark-surface border-blue-500 ring-2 ring-blue-500/20 shadow-xl'
                  : p.id === 'elite'
                  ? 'bg-white dark:bg-dark-surface border-amber-500/80 shadow-lg'
                  : 'bg-white/80 dark:bg-dark-surface/60 border-slate-200 dark:border-slate-800'
              }`}
            >
              {p.isPopular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-black uppercase tracking-wider shadow-md whitespace-nowrap">
                  Mais Escolhido
                </div>
              )}

              {isBlack && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-xs font-black uppercase tracking-wider shadow-lg flex items-center gap-1 font-mono whitespace-nowrap">
                  <span className="text-slate-950" style={{ color: '#020617' }}>👑 Até a Posse</span>
                </div>
              )}

              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlanIcon plan={p.id} size="md" />
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-black uppercase border ${p.badgeColor}`}>
                        {p.badge}
                      </span>
                    </div>
                    {isCurrent && (
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 shrink-0">
                        <CheckCircle2 className="w-4 h-4" /> Atual
                      </span>
                    )}
                  </div>

                  <h3 className={`text-2xl font-black mt-3 ${
                    isBlack 
                      ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-200 drop-shadow-sm' 
                      : 'text-slate-900 dark:text-white'
                  }`}>
                    {p.name}
                  </h3>
                  <p className={`text-xs mt-1 min-h-[36px] ${
                    isBlack ? 'text-slate-200' : 'text-slate-500 dark:text-slate-400'
                  }`}>
                    {p.description}
                  </p>
                </div>

                {/* Preço */}
                <div className={`pb-4 border-b ${isBlack ? 'border-amber-400/20' : 'border-slate-100 dark:border-slate-800'}`}>
                  {isBlack ? (
                    isAnnual ? (
                      <div>
                        <span className="text-3xl font-black text-amber-400">12x R$ 124,75</span>
                        <p className="text-[11px] text-amber-300 font-bold mt-1">
                          R$ 1.497 à vista • Acesso Perpétuo
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-4xl font-black text-white">R$ 197</span>
                          <span className="text-xs font-bold text-amber-300">/mês</span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1 font-medium">Sem fidelidade ou carência</p>
                      </div>
                    )
                  ) : (
                    <div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-black text-slate-900 dark:text-white">
                          R$ {price.toFixed(price % 1 === 0 ? 0 : 2)}
                        </span>
                        {p.priceMonthly > 0 && (
                          <span className="text-xs font-bold text-slate-400">/mês</span>
                        )}
                      </div>
                      {isAnnual && p.priceMonthly > 0 ? (
                        <div className="mt-1 space-y-0.5">
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                            De <span className="line-through decoration-red-500/70 font-bold">R$ {p.priceMonthly.toFixed(0)}/mês</span> no avulso
                          </p>
                          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                            Faturado R$ {(p.priceAnnualPerMonth * 12).toFixed(0)}/ano • Economia de 51%
                          </p>
                        </div>
                      ) : !isAnnual && p.priceMonthly > 0 ? (
                        <p className="text-[11px] text-amber-600 dark:text-amber-400 font-bold mt-1">
                          Plano mensal avulso • Dica: No anual sai por R$ {p.priceAnnualPerMonth.toFixed(0)}/mês
                        </p>
                      ) : null}
                    </div>
                  )}
                </div>

                {/* Lista de Recursos */}
                <div className="space-y-2.5 text-xs">
                  <p className={`font-bold uppercase tracking-wider text-[11px] ${
                    isBlack ? 'text-amber-400 font-black' : 'text-slate-800 dark:text-slate-200'
                  }`}>
                    Recursos Inclusos:
                  </p>
                  {p.features.map((feat, idx) => (
                    <div key={idx} className={`flex items-start gap-2 ${
                      isBlack ? 'text-slate-100 font-medium' : 'text-slate-700 dark:text-slate-300'
                    }`}>
                      <Check className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isBlack ? 'text-amber-400' : 'text-emerald-500'
                      }`} />
                      <span>{feat}</span>
                    </div>
                  ))}

                  {p.notIncluded.length > 0 && (
                    <>
                      <div className="pt-1" />
                      {p.notIncluded.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-slate-400 dark:text-slate-500">
                          <X className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          <span className="line-through">{feat}</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>

              {/* Botão de Ação */}
              <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800">
                {isCurrent ? (
                  <button
                    disabled
                    className="w-full py-3 rounded-xl font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-default"
                  >
                    Seu Plano Atual
                  </button>
                ) : (
                  <button
                    onClick={() => onSelectPlanForCheckout(p.id)}
                    className={`w-full py-3 rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 ${
                      isBlack
                        ? 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-slate-950 shadow-amber-500/25 hover:brightness-110'
                        : p.id === 'elite'
                        ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-500/20'
                        : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/25'
                    }`}
                  >
                    <span>{p.ctaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {/* Transparência de Preço, Periodicidade e Renovação (CDC Art. 39) */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/5 text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed space-y-1">
                  <p>
                    <strong>Cobrança:</strong> {isBlack ? 'Pagamento único com acesso perpétuo (sem renovação).' : isAnnual ? `Plano anual (12x de R$ ${p.priceAnnualPerMonth.toFixed(0)} • Total de R$ ${(p.priceAnnualPerMonth * 12).toFixed(0)}/ano).` : `Plano mensal (R$ ${p.priceMonthly.toFixed(0)}/mês recorrente).`}
                  </p>
                  {!isBlack && (
                    <p>
                      <strong>Renovação Automática:</strong> Renovação periódica com <strong>notificação prévia por e-mail com 30 dias e 7 dias de antecedência</strong>. Cancele com 1 clique a qualquer momento.
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabela de Comparação Completa */}
      <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-white/10 rounded-3xl p-5 sm:p-10 shadow-sm space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Comparativo Completo dos 4 Planos
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Mais de 20 funcionalidades detalhadas para você comparar lado a lado:
          </p>
        </div>

        {/* Visualização Mobile Empilhada (< md) */}
        <div className="md:hidden space-y-5">
          {comparisonMatrix.map((cat, catIdx) => (
            <div key={catIdx} className="space-y-3">
              <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900/70">
                {cat.category}
              </h3>
              <div className="space-y-2.5">
                {cat.items.map((item, itemIdx) => (
                  <div
                    key={itemIdx}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-white/[0.02] space-y-2.5"
                  >
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">{item.name}</p>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/70 dark:border-white/5 flex flex-col gap-0.5">
                        <span className="text-[10px] font-black uppercase text-orange-600 dark:text-orange-400">Passe R$ 97</span>
                        <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                          {typeof item.aspirante === 'boolean' ? (
                            item.aspirante ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <X className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            item.aspirante
                          )}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/70 dark:border-white/5 flex flex-col gap-0.5">
                        <span className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400">PRO</span>
                        <span className="font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                          {typeof item.pro === 'boolean' ? (
                            item.pro ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <X className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            item.pro
                          )}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/70 dark:border-white/5 flex flex-col gap-0.5">
                        <span className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-400">ELITE VIP</span>
                        <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                          {typeof item.elite === 'boolean' ? (
                            item.elite ? <Check className="w-3.5 h-3.5 text-amber-500" /> : <X className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            item.elite
                          )}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 flex flex-col gap-0.5">
                        <span className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-300">👑 BLACK</span>
                        <span className="font-black text-amber-600 dark:text-amber-300 flex items-center gap-1">
                          {typeof (item as any).black === 'boolean' ? (
                            (item as any).black ? <Check className="w-3.5 h-3.5 text-amber-500" /> : <X className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            (item as any).black
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Tabela Desktop / Tablet (>= md) */}
        <div className="hidden md:block overflow-x-auto no-scrollbar max-w-full">
          <table className="w-full text-left text-xs min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase font-black">
                <th className="py-4 px-4 w-2/5">Funcionalidade</th>
                <th className="py-4 px-3 text-center text-orange-600 dark:text-orange-400">PASSE R$ 97</th>
                <th className="py-4 px-3 text-center text-blue-600 dark:text-blue-400">PRO</th>
                <th className="py-4 px-3 text-center text-amber-500">ELITE VIP</th>
                <th className="py-4 px-3 text-center text-amber-400 bg-amber-500/10 rounded-t-xl font-black">👑 BLACK</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {comparisonMatrix.map((cat, catIdx) => (
                <React.Fragment key={catIdx}>
                  <tr className="bg-slate-50 dark:bg-slate-900/60">
                    <td colSpan={5} className="py-3 px-4 font-black text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                      {cat.category}
                    </td>
                  </tr>
                  {cat.items.map((item, itemIdx) => (
                    <tr key={itemIdx} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-700 dark:text-slate-300">{item.name}</td>
                      <td className="py-3 px-3 text-center text-slate-500">
                        {typeof item.aspirante === 'boolean' ? (
                          item.aspirante ? <Check className="w-4 h-4 text-emerald-500 mx-auto" /> : <X className="w-4 h-4 text-slate-400 mx-auto" />
                        ) : (
                          item.aspirante
                        )}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-blue-600 dark:text-blue-400">
                        {typeof item.pro === 'boolean' ? (
                          item.pro ? <Check className="w-4 h-4 text-emerald-500 mx-auto" /> : <X className="w-4 h-4 text-slate-400 mx-auto" />
                        ) : (
                          item.pro
                        )}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-amber-600 dark:text-amber-400">
                        {typeof item.elite === 'boolean' ? (
                          item.elite ? <Check className="w-4 h-4 text-amber-500 mx-auto" /> : <X className="w-4 h-4 text-slate-400 mx-auto" />
                        ) : (
                          item.elite
                        )}
                      </td>
                      <td className="py-3 px-3 text-center font-black text-amber-500 dark:text-amber-400 bg-amber-500/5">
                        {typeof (item as any).black === 'boolean' ? (
                          (item as any).black ? <Check className="w-4 h-4 text-amber-400 mx-auto" /> : <X className="w-4 h-4 text-slate-400 mx-auto" />
                        ) : (
                          (item as any).black
                        )}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Seção de Dúvidas Frequentes (FAQ) */}
      <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-blue-500" />
            Perguntas Frequentes sobre os Planos
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tudo o que você precisa saber antes de iniciar sua preparação de elite.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-5 text-left font-bold text-sm text-slate-900 dark:text-white flex items-center justify-between gap-4"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selo de Garantia CDC 7 Dias */}
      <div className="p-6 rounded-3xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-black text-base text-slate-900 dark:text-white">
            Garantia Incondicional de 7 Dias do Código de Defesa do Consumidor
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
            Assine com total tranquilidade. Se dentro de 7 dias você entender que a inteligência cognitiva da plataforma não é para você, basta nos enviar um e-mail ou mensagem no WhatsApp que reembolsamos 100% do valor pago.
          </p>
        </div>
      </div>

    </div>
  );
};
