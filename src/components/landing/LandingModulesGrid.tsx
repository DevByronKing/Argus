'use client';

import React from 'react';
import { Activity, ChevronRight, Crosshair, Feather, Scale, ScrollText, ShieldAlert, Sparkles } from 'lucide-react';

interface LandingModulesGridProps {
  onStartEdital: () => void;
  onNavigateTab?: (tab: string) => void;
  onStartDiscursivas?: () => void;
}

/**
 * Bento dos 6 pilares do Argus (extraído do LandingHero para code splitting).
 * Reutilizado pelo visitante (abaixo do Hero) e pelo aluno logado (abaixo do painel "Hoje").
 */
export const LandingModulesGrid: React.FC<LandingModulesGridProps> = ({
  onStartEdital,
  onNavigateTab,
  onStartDiscursivas,
}) => {
  return (
    <section id="modulos" aria-label="Pilares do Argus" className="relative px-4 sm:px-6 lg:px-8 pt-4 pb-16 max-w-7xl mx-auto font-sans">
    <div className="text-left max-w-7xl mx-auto">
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
        <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm hover:shadow-xl transition-all duration-200 hover:border-indigo-400 dark:hover:border-indigo-500 group flex flex-col justify-between">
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
              type="button"
              onClick={() => onNavigateTab ? onNavigateTab('simulator') : onStartEdital()}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-black text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer"
            >
              <span>Entrar na Arena</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Card 2: Analisador de Editais & Copiloto Jurídico */}
        <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm hover:shadow-xl transition-all duration-200 hover:border-indigo-400 dark:hover:border-indigo-500 group flex flex-col justify-between">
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
              type="button"
              onClick={onStartEdital}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-black text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors cursor-pointer"
            >
              <span>Escanear Edital</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Card 3: Caderno de Erros & Revanche */}
        <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm hover:shadow-xl transition-all duration-200 hover:border-rose-400 dark:hover:border-rose-500 group flex flex-col justify-between">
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
              type="button"
              onClick={() => onNavigateTab ? onNavigateTab('mistakes') : onStartEdital()}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-black text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 transition-colors cursor-pointer"
            >
              <span>Ver Caderno</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Card 4: Smart Vade Mecum & Lei Seca 80/20 */}
        <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm hover:shadow-xl transition-all duration-200 hover:border-amber-400 dark:hover:border-amber-500 group flex flex-col justify-between">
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
              type="button"
              onClick={() => onNavigateTab ? onNavigateTab('vademecum') : onStartEdital()}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-black text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors cursor-pointer"
            >
              <span>Abrir Vade Mecum</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Card 5: Discursivas & Redação IA */}
        <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm hover:shadow-xl transition-all duration-200 hover:border-cyan-400 dark:hover:border-cyan-500 group flex flex-col justify-between">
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
              type="button"
              onClick={() => onStartDiscursivas ? onStartDiscursivas() : (onNavigateTab ? onNavigateTab('discursivas') : onStartEdital())}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-black text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors cursor-pointer"
            >
              <span>Treinar Redação</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Card 6: Cockpit de Dados & Previsão TRI */}
        <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm hover:shadow-xl transition-all duration-200 hover:border-emerald-400 dark:hover:border-emerald-500 group flex flex-col justify-between">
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
              type="button"
              onClick={() => onNavigateTab ? onNavigateTab('dashboard') : onStartEdital()}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-black text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer"
            >
              <span>Ver Cockpit</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

      </div>
    </div>
    </section>
  );
};
