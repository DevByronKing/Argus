import React, { useState, useMemo } from 'react';
import { Crown, CheckCircle2, Sparkles, Target, ChevronDown, Lock, Zap } from 'lucide-react';
import { SubscriptionPlan } from '@/lib/types';
import { INITIAL_EXAMS } from '@/lib/examsCatalog';
import { GoogleAIEngineBadge } from '@/components/GoogleAIEngineBadge';
import { PlanIcon } from '@/components/pricing/PlanIcon';

interface LandingPricingProps {
  onSelectPlan: (plan: SubscriptionPlan) => void;
  onOpenPricing?: () => void;
}

export const LandingPricing: React.FC<LandingPricingProps> = ({
  onSelectPlan,
  onOpenPricing,
}) => {
  const [selectedLaunchExam, setSelectedLaunchExam] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('argus_target_exam');
      if (saved && INITIAL_EXAMS.some((e) => e.title === saved)) return saved;
    }
    return INITIAL_EXAMS[0]?.title || 'INSS - Técnico do Seguro Social';
  });

  const groupedExams = useMemo(() => {
    return {
      publicado: INITIAL_EXAMS.filter((e) => e.status === 'publicado'),
      confirmado: INITIAL_EXAMS.filter((e) => e.status === 'confirmado'),
      previsto: INITIAL_EXAMS.filter((e) => e.status === 'previsto' || !e.status),
      rumor: INITIAL_EXAMS.filter((e) => e.status === 'rumor'),
    };
  }, []);
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" id="pricing">
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-500 dark:text-amber-400 text-sm font-bold mb-4 shadow-sm">
          <Crown className="w-4 h-4 fill-amber-500 dark:fill-amber-400" />
          <span>Investimento no seu cargo público</span>
        </div>
        <h2 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white leading-tight">
          Planos Simples e Transparentes
        </h2>
        <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-medium">
          Cancele a qualquer momento com 1 clique. Garantia incondicional de 7 dias com reembolso integral.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch relative z-10">
        
        {/* Glow de Fundo (Atrás dos cards) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-blue-500/10 dark:bg-indigo-500/10 blur-[120px] rounded-full -z-10 pointer-events-none" />

        {/* Card 1: Passe Edital Único (1 Concurso • até 180 dias) */}
        <div className="group bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl p-8 sm:p-10 rounded-[2rem] flex flex-col justify-between border border-slate-200/60 dark:border-white/5 hover:border-orange-400 dark:hover:border-orange-500/40 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-orange-500/10">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <PlanIcon plan="lancamento" size="lg" />
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-black uppercase tracking-wider">
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>1 Concurso • Até 180d</span>
              </div>
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
              Passe Edital Único
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
              Foco cirúrgico em 1 concurso específico até a prova (limite de 180 dias)
            </p>
            
            <div className="mt-8 mb-8 flex items-baseline gap-2">
              <span className="text-5xl font-black text-slate-900 dark:text-white">R$ 97</span>
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">/ taxa única</span>
            </div>

            <ul className="space-y-4 text-sm font-medium text-slate-700 dark:text-slate-300 border-t border-slate-200/60 dark:border-white/5 pt-8">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0" />
                <span><strong>1 Edital Travado</strong> por até 180 dias ou data da prova</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0" />
                <span>Banco de 2.600+ Questões Oficiais Auditadas (8 Bancas)</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0" />
                <span>Diagnósticos de Pegadinhas com IA</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0" />
                <span>Edital Verticalizado 80/20 &amp; Rota de Carga Horária</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0" />
                <span>Caderno de Erros Automático + Repetição Espaçada SM-2</span>
              </li>
            </ul>
            <div className="mt-6 pt-5 border-t border-slate-200/60 dark:border-white/5 space-y-1.5">
              <label htmlFor="landing-pass-exam-select" className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>Escolha o concurso do seu Passe:</span>
              </label>
              <div className="relative">
                <select
                  id="landing-pass-exam-select"
                  value={selectedLaunchExam}
                  onChange={(e) => {
                    setSelectedLaunchExam(e.target.value);
                    try {
                      localStorage.setItem('argus_target_exam', e.target.value);
                    } catch {}
                  }}
                  aria-label="Selecione o concurso para o Passe de R$ 97"
                  className="w-full appearance-none pl-3 pr-9 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs border border-orange-300 dark:border-orange-500/40 focus:outline-none focus:ring-2 focus:ring-orange-400 cursor-pointer"
                >
                  <optgroup label="Editais Abertos / Publicados">
                    {groupedExams.publicado.map((exam) => (
                      <option key={exam.id} value={exam.title}>
                        {exam.title} ({exam.banca})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Concursos Confirmados & Autorizados">
                    {groupedExams.confirmado.map((exam) => (
                      <option key={exam.id} value={exam.title}>
                        {exam.title} ({exam.banca})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Concursos Previstos 2027">
                    {groupedExams.previsto.map((exam) => (
                      <option key={exam.id} value={exam.title}>
                        {exam.title} ({exam.banca})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Rumores & Comissões">
                    {groupedExams.rumor.map((exam) => (
                      <option key={exam.id} value={exam.title}>
                        {exam.title} ({exam.banca})
                      </option>
                    ))}
                  </optgroup>
                </select>
                <ChevronDown className="w-4 h-4 text-orange-600 dark:text-orange-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3 text-orange-500 shrink-0" />
                <span>Vinculado a 1 concurso por até 180 dias.</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              try {
                localStorage.setItem('argus_target_exam', selectedLaunchExam);
              } catch {}
              onSelectPlan('lancamento');
            }}
            className="mt-6 w-full py-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-black text-base transition-all duration-300 shadow-lg shadow-orange-600/25 hover:shadow-orange-600/40 transform hover:scale-[1.02] cursor-pointer"
          >
            Garantir Passe por R$ 97
          </button>
        </div>

        {/* Plano Gabarito Pro (Mais Popular) */}
        <div className="relative bg-white dark:bg-[#0b101b] p-8 sm:p-10 rounded-[2rem] flex flex-col justify-between transform lg:-translate-y-6 z-20 shadow-[0_20px_60px_-15px_rgba(99,102,241,0.3)] dark:shadow-[0_20px_60px_-15px_rgba(99,102,241,0.15)] transition-transform duration-500 hover:-translate-y-8">
          
          {/* Borda Gradiente via Pseudo-elemento */}
          <div className="absolute inset-0 rounded-[2rem] p-[2px] bg-gradient-to-b from-indigo-500 via-blue-500 to-cyan-400 -z-10" />
          <div className="absolute inset-[2px] rounded-[calc(2rem-2px)] bg-white dark:bg-[#0d1321] -z-10" />

          {/* Badge Recomendado */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 text-white text-[10px] sm:text-xs font-bold shadow-[0_0_20px_rgba(99,102,241,0.5)] whitespace-nowrap flex items-center gap-1.5 border border-white/20">
            <Crown className="w-3.5 h-3.5" />
            Recomendado por aprovados
          </div>

          <div>
            <div className="flex items-center gap-3 mb-2">
              <PlanIcon plan="pro" size="lg" />
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500 dark:from-indigo-400 dark:to-cyan-300">
                Gabarito Pro
              </h3>
            </div>
            <div className="pt-1 pb-1">
              <GoogleAIEngineBadge variant="card" modelName="Argus Flash • Gemini 3.8 Flash" />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-semibold">O Copiloto Cognitivo de Alta Performance</p>
            
            <div className="mt-8 mb-8">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-slate-900 dark:text-white tracking-tight">R$ 49<span className="text-3xl text-slate-400">,00</span></span>
                <span className="text-sm font-bold text-slate-400">/ mês</span>
              </div>
              <div className="inline-flex items-center gap-2 mt-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-3 py-1.5 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">
                  De R$ 99/mês • 51% OFF no Anual (R$ 588/ano)
                </p>
              </div>
            </div>

            <ul className="space-y-4 text-sm font-semibold text-slate-700 dark:text-slate-200 border-t border-slate-100 dark:border-white/5 pt-8">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-500 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900 dark:text-white">Editais Ilimitados em todo o Brasil:</strong> Análise verticalizada e rota 80/20 de quantos concursos quiser simultaneamente</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-500 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900 dark:text-white">Diagnóstico Cognitivo:</strong> Classificação dos 4 tipos de falha</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-500 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900 dark:text-white">Cronograma Adaptativo:</strong> Recalibra carga horária sem quebra</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-500 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900 dark:text-white">Heatmap Analítico</strong> de pontos cegos e lei seca cobrada</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-500 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900 dark:text-white">Flashcards SRS Automáticos</strong> (Repetição Espaçada)</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onSelectPlan('pro')}
            className="mt-10 w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 hover:from-indigo-500 hover:via-blue-500 hover:to-cyan-400 text-white font-black text-base tracking-wide transition-all duration-300 shadow-[0_10px_30px_-10px_rgba(99,102,241,0.6)] hover:shadow-[0_15px_40px_-10px_rgba(99,102,241,0.8)] transform hover:scale-[1.02] cursor-pointer"
          >
            Assinar Plano Pro
          </button>
        </div>

        {/* Plano Elite / Mentoria IA */}
        <div className="group bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl p-8 sm:p-10 rounded-[2rem] flex flex-col justify-between border border-slate-200/60 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-slate-200/50 dark:hover:shadow-black/50">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <PlanIcon plan="elite" size="lg" />
              <h3 className="text-2xl font-black text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors">Elite &amp; Discursivas</h3>
            </div>
            <div className="pt-1 pb-1">
              <GoogleAIEngineBadge variant="card" modelName="Argus Neural • Gemini 4 Hydrogen" />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Carreiras Jurídicas, Fiscais, OAB e Tribunais</p>
            
            <div className="mt-8 mb-8">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-slate-900 dark:text-white tracking-tight">R$ 89<span className="text-3xl text-slate-400">,00</span></span>
                <span className="text-sm font-bold text-slate-400">/ mês</span>
              </div>
              <div className="inline-flex items-center gap-2 mt-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-3 py-1.5 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <p className="text-xs text-amber-700 dark:text-amber-400 font-bold">
                  De R$ 189/mês • 53% OFF no Anual (R$ 1.068/ano)
                </p>
              </div>
            </div>

            <ul className="space-y-4 text-sm font-medium text-slate-700 dark:text-slate-300 border-t border-slate-200/60 dark:border-white/5 pt-8">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900 dark:text-white">Tudo do Plano Pro incluído</strong> com acesso irrestrito</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900 dark:text-white">Estúdio de Discursivas:</strong> Correção de peças e redações por IA</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900 dark:text-white">Espelho Oficial da Banca:</strong> Critérios Cebraspe, FGV, FCC, OAB</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900 dark:text-white">Psicometria TRI:</strong> Decodificação dos 8 arquétipos de distratores da banca</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900 dark:text-white">Acesso Web + Mobile:</strong> Progresso sincronizado na plataforma e no app</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onSelectPlan('elite')}
            className="mt-10 w-full py-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 font-extrabold text-base transition-all duration-300 group-hover:border-amber-400 dark:group-hover:border-amber-500/50 group-hover:text-amber-600 dark:group-hover:text-amber-400 shadow-sm group-hover:shadow-md cursor-pointer"
          >
            Assinar Plano Elite
          </button>
        </div>

      </div>

      {/* CARD VIP: PLANO BLACK VITALÍCIO */}
      <div className="preserve-dark mt-12 relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40 border-2 border-amber-500/50 text-white shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold">
              <Crown className="w-3.5 h-3.5 fill-amber-300" />
              <span>Acesso Até a Posse • Edição Black</span>
            </div>
            <div className="flex items-center gap-3.5 pt-1">
              <PlanIcon plan="black" size="lg" />
              <h3 className="text-2xl sm:text-3xl font-black text-white drop-shadow-sm">
                Plano Black Vitalício
              </h3>
            </div>
            <p className="text-slate-200 text-xs sm:text-sm max-w-2xl leading-relaxed font-medium">
              Pague uma única vez e nunca mais compre cursos ou plataformas. Tenha acesso perpétuo irrestrito a todas as ferramentas, IAs e atualizações até ser nomeado no Diário Oficial.
            </p>
          </div>

          <div className="text-left lg:text-right shrink-0 space-y-3">
            <div>
              <p className="text-xs font-bold text-amber-400">12x de R$ 124,75 sem juros</p>
              <div className="flex items-baseline lg:justify-end gap-1">
                <span className="text-4xl font-black text-white">R$ 1.497</span>
                <span className="text-xs font-bold text-amber-400">/ único</span>
              </div>
              <p className="text-[11px] text-amber-200/90 font-medium">ou R$ 197/mês no plano recorrente</p>
            </div>

            <button
              type="button"
              onClick={() => onSelectPlan('black')}
              className="w-full lg:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 fill-slate-950" />
              <span>Garantir Acesso Vitalício Black</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
