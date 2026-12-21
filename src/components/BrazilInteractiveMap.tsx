'use client';

import React, { useState, useMemo } from 'react';
import {
  MapPin,
  ChevronRight,
  Globe,
  RotateCcw,
  Layers,
} from 'lucide-react';
import { BrazilRegion, ConcursoRadarItem } from '@/lib/types';
import {
  BRAZIL_STATES_GEO,
  REGION_COLORS,
  type BrazilStateGeo,
} from '@/lib/brazilStatesGeo';

interface BrazilInteractiveMapProps {
  concursos: ConcursoRadarItem[];
  selectedRegion: BrazilRegion | 'todos';
  onSelectRegion: (region: BrazilRegion | 'todos') => void;
  selectedState?: string | null;
  onSelectState?: (uf: string | null, region: BrazilRegion) => void;
  includeFederalInRegion?: boolean;
  onToggleIncludeFederal?: (val: boolean) => void;
  onScrollToResults?: () => void;
}

const MACRO_REGIONS: BrazilRegion[] = ['Sudeste', 'Nordeste', 'Sul', 'Centro-Oeste', 'Norte'];

export const BrazilInteractiveMap: React.FC<BrazilInteractiveMapProps> = ({
  concursos,
  selectedRegion,
  onSelectRegion,
  selectedState = null,
  onSelectState,
  includeFederalInRegion = true,
  onToggleIncludeFederal,
  onScrollToResults,
}) => {
  const [hoveredState, setHoveredState] = useState<BrazilStateGeo | null>(null);

  const nationalExams = useMemo(
    () => concursos.filter((c) => c.region === 'Nacional' || c.scope === 'Nacional'),
    [concursos]
  );

  const stateCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const st of BRAZIL_STATES_GEO) {
      counts[st.uf] = concursos.filter(
        (c) =>
          (c.stateCode || '').toUpperCase() === st.uf ||
          new RegExp(`\\b${st.uf}\\b`, 'i').test(`${c.location} ${c.title}`)
      ).length;
    }
    return counts;
  }, [concursos]);

  const activeStateObj = useMemo(
    () =>
      hoveredState ||
      (selectedState ? BRAZIL_STATES_GEO.find((s) => s.uf === selectedState) || null : null),
    [hoveredState, selectedState]
  );

  const focusRegion: BrazilRegion = activeStateObj
    ? activeStateObj.region
    : selectedRegion !== 'todos'
    ? selectedRegion
    : 'Nacional';

  const panelExams = useMemo(() => {
    if (activeStateObj) {
      const local = concursos.filter(
        (c) =>
          (c.stateCode || '').toUpperCase() === activeStateObj.uf ||
          new RegExp(`\\b${activeStateObj.uf}\\b`, 'i').test(`${c.location} ${c.title}`)
      );
      return includeFederalInRegion ? [...local, ...nationalExams] : local;
    }
    if (selectedRegion !== 'todos' && selectedRegion !== 'Nacional') {
      const reg = concursos.filter((c) => c.region === selectedRegion);
      return includeFederalInRegion ? [...reg, ...nationalExams] : reg;
    }
    return concursos;
  }, [activeStateObj, selectedRegion, concursos, nationalExams, includeFederalInRegion]);

  const openCount = panelExams.filter((c) => c.status === 'publicado').length;
  const predictedCount = panelExams.filter((c) => c.status === 'confirmado' || c.status === 'previsto').length;
  const topSalary = useMemo(() => {
    let bestNum = 0;
    let bestStr = 'R$ 14.800,00';
    for (const c of panelExams) {
      const digits = parseFloat((c.salary || '').replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, '')) || 0;
      if (digits > bestNum) {
        bestNum = digits;
        bestStr = c.salary;
      }
    }
    return bestStr;
  }, [panelExams]);

  const themeColors = REGION_COLORS[focusRegion] || REGION_COLORS.Nacional;

  return (
    <div className="rounded-3xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-white/10 p-5 sm:p-7 shadow-sm space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 mb-1.5">
            <Globe className="w-3.5 h-3.5" />
            <span>Atlas Cartográfico • 27 UFs &amp; 5 Macrorregiões</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Mapa Interativo do Brasil por Estado (UF) e Região
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Passe o mouse ou clique em <strong>qualquer um dos 27 estados</strong> para filtrar editais locais e federais na hora.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onToggleIncludeFederal && (
            <button
              type="button"
              onClick={() => onToggleIncludeFederal(!includeFederalInRegion)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                includeFederalInRegion
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{includeFederalInRegion ? '+ Nacionais Incluídos' : 'Só Editais Locais'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onSelectState?.(null, 'Nacional');
              onSelectRegion('todos');
            }}
            className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedRegion === 'todos' && !selectedState
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Todo o Brasil ({concursos.length})</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 relative rounded-3xl bg-gradient-to-br from-slate-900 via-[#0B1222] to-slate-950 border border-slate-800 p-4 flex flex-col items-center justify-center overflow-hidden shadow-inner">
          <div className="w-full max-w-[490px] aspect-square relative flex items-center justify-center">
            <svg viewBox="0 0 580 610" className="w-full h-full select-none drop-shadow-[0_10px_22px_rgba(0,0,0,0.55)]">
              <defs>
                <filter id="uf-glow" x="-25%" y="-25%" width="150%" height="150%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {BRAZIL_STATES_GEO.map((st) => {
                const regColor = REGION_COLORS[st.region];
                const isUfSelected = selectedState === st.uf;
                const isRegionSelected = !selectedState && selectedRegion === st.region;
                const isHovered = hoveredState?.uf === st.uf;
                const count = stateCounts[st.uf] || 0;
                const highlighted = isUfSelected || isRegionSelected || isHovered;

                return (
                  <g
                    key={st.uf}
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={() => setHoveredState(st)}
                    onMouseLeave={() => setHoveredState(null)}
                    onClick={() => {
                      if (isUfSelected) {
                        onSelectState?.(null, 'Nacional');
                        onSelectRegion('todos');
                      } else {
                        onSelectState?.(st.uf, st.region);
                      }
                    }}
                  >
                    <path
                      d={st.path}
                      fill={highlighted ? regColor.fill : count > 0 ? `${regColor.fill}55` : '#1E293B'}
                      stroke={isUfSelected || isHovered ? '#FFFFFF' : '#64748B'}
                      strokeWidth={isUfSelected || isHovered ? 2.4 : 1.1}
                      strokeLinejoin="round"
                      style={{ filter: isUfSelected || isHovered ? 'url(#uf-glow)' : undefined }}
                    />
                    <text
                      x={st.labelPos.x}
                      y={st.labelPos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="pointer-events-none font-black"
                      fill={highlighted ? '#FFFFFF' : '#CBD5E1'}
                      fontSize={st.uf === 'DF' || st.uf === 'SE' || st.uf === 'AL' ? 8.5 : 10.5}
                    >
                      {st.uf}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {MACRO_REGIONS.map((reg) => {
              const active = selectedRegion === reg && !selectedState;
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => {
                    onSelectState?.(null, reg);
                    onSelectRegion(active ? 'todos' : reg);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 border-white shadow'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/15'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: REGION_COLORS[reg].fill }} />
                  <span>{reg}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: themeColors.fill }} />
                  <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                    {activeStateObj
                      ? `${activeStateObj.name} (${activeStateObj.uf})`
                      : selectedRegion !== 'todos'
                      ? `Região ${selectedRegion}`
                      : 'Brasil — Visão Nacional'}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    {activeStateObj
                      ? `Capital: ${activeStateObj.capital} • Região ${activeStateObj.region}`
                      : 'Clique em qualquer estado (UF) do mapa ao lado para filtrar'}
                  </span>
                </p>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border shrink-0 ${themeColors.badge}`}>
                {selectedState ? `UF: ${selectedState}` : selectedRegion !== 'todos' ? 'Filtro Ativo' : '27 Estados'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-white/10">
                <span className="text-[10px] uppercase font-black text-slate-400">Oportunidades</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white">
                  {panelExams.length}
                </p>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                  {openCount} abertos • {predictedCount} previstos
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-white/10">
                <span className="text-[10px] uppercase font-black text-slate-400">Maior Salário</span>
                <p className="text-lg font-black text-emerald-600 dark:text-emerald-400 truncate">
                  {topSalary}
                </p>
                <span className="text-[10px] text-slate-400 font-medium">Remuneração mapeada</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-white/10 space-y-1 text-xs">
              <span className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400">
                Destaque Imediato:
              </span>
              <p className="font-bold text-slate-900 dark:text-white leading-snug">
                {panelExams[0]?.title || 'Editais Federais e Estaduais com vagas ativas'}
              </p>
            </div>

            {/* Grade rápida das 27 siglas de UF clicáveis */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                Atalho Rápido por Estado (UF):
              </span>
              <div className="flex flex-wrap gap-1">
                {BRAZIL_STATES_GEO.map((st) => {
                  const active = selectedState === st.uf;
                  return (
                    <button
                      key={st.uf}
                      type="button"
                      onClick={() => {
                        if (active) {
                          onSelectState?.(null, 'Nacional');
                          onSelectRegion('todos');
                        } else {
                          onSelectState?.(st.uf, st.region);
                        }
                      }}
                      className={`px-2 py-1 rounded-lg text-[11px] font-black border transition-all cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                      }`}
                    >
                      {st.uf}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (activeStateObj && selectedState !== activeStateObj.uf) {
                  onSelectState?.(activeStateObj.uf, activeStateObj.region);
                }
                onScrollToResults?.();
              }}
              className="w-full py-3 rounded-xl font-black text-xs bg-blue-600 hover:bg-blue-500 text-white transition-all flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 cursor-pointer"
            >
              <span>
                Ver {panelExams.length} Editais {activeStateObj ? `para ${activeStateObj.uf}` : ''}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};




