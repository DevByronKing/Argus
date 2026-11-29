import React from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { GUARDIAN_ANIMALS } from '@/lib/guardianAnimals';
import type { GuardianAnimal, GuardianAnimalId } from '@/lib/types';

export const GUARDIAN_ACCENT_HEX: Record<GuardianAnimalId, string> = {
  gaviao: '#14B8A6',
  coruja: '#3B82F6',
  lobo: '#F59E0B',
  leao: '#EAB308',
  raposa: '#EC4899',
  onca: '#D97706',
  fenix: '#F97316',
};

export const GUARDIAN_BONUS_TEXT: Record<GuardianAnimalId, string> = {
  gaviao: '+18% Imunidade a Pegadinhas — Dir. Administrativo e Português FGV/Cebraspe',
  coruja: '+22% Retenção em Legislação Tributária, Penal e Lei Seca',
  lobo: '+15% Desempenho em Provas com Mais de 100 Questões',
  leao: '+20% em Questões Nível Difícil (Nível II/III Cebraspe e FGV)',
  raposa: '+25% Precisão em Raciocínio Lógico e Interpretação',
  onca: '+30% Velocidade Média por Questão (< 90s/questão)',
  fenix: '+35% Performance Após Revisar Erros no Modo Revanche',
};

interface GuardianCinematicStageProps {
  guardian: GuardianAnimal;
  isRecommended: boolean;
  targetBanca: string;
}

/**
 * Opção 2 — Palco Cinematográfico Obsidian para o Guardião Cognitivo (paridade Web ↔ Mobile):
 * Halo radial dinâmico + anel orbital tracejado + retrato circular 206px + ficha tática glass.
 */
export const GuardianCinematicStage: React.FC<GuardianCinematicStageProps> = ({
  guardian,
  isRecommended,
  targetBanca,
}) => {
  const accent = GUARDIAN_ACCENT_HEX[guardian.id] || '#3B82F6';
  const bonusText = GUARDIAN_BONUS_TEXT[guardian.id] || guardian.cognitiveStyle;
  const haloId = `guardianHalo-${guardian.id}`;

  const statItems = [
    { label: 'Foco', value: guardian.stats.foco, color: accent },
    { label: 'Velocidade', value: guardian.stats.velocidade, color: '#38BDF8' },
    { label: 'Resiliência', value: guardian.stats.resiliencia, color: '#34D399' },
    { label: 'Estratégia', value: guardian.stats.estrategia, color: '#818CF8' },
  ];

  return (
    <div
      key={guardian.id}
      className="flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-200"
    >
      {/* Palco Hero: Halo SVG + Anel Orbital + Retrato Circular 206px */}
      <div className="relative flex items-center justify-center h-[244px]">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <svg
            width="310"
            height="310"
            viewBox="0 0 310 310"
            className="select-none"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={accent} stopOpacity="0.42" />
                <stop offset="52%" stopColor={accent} stopOpacity="0.14" />
                <stop offset="100%" stopColor="#080C14" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect x="0" y="0" width="310" height="310" fill={`url(#${haloId})`} />
            <circle
              cx="155"
              cy="155"
              r="114"
              fill="none"
              stroke={accent}
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
          </svg>
        </div>

        <div
          className="relative w-[206px] h-[206px] rounded-full overflow-hidden bg-[#080C14] border-[2.5px] transition-all duration-300"
          style={{
            borderColor: accent,
            boxShadow: `0 8px 28px ${accent}70`,
          }}
        >
          <img
            src={guardian.avatar3dUrl || `/images/avatars/${guardian.id}.webp`}
            alt={guardian.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Pill flutuante ancorada na base do retrato */}
        <div
          className="absolute bottom-[6px] inline-flex items-center gap-1.5 px-3 py-[5px] rounded-full border shadow-[0_3px_8px_rgba(0,0,0,0.4)]"
          style={{
            backgroundColor: isRecommended ? '#059669' : '#0F172A',
            borderColor: isRecommended ? '#34D399' : accent,
          }}
        >
          <Sparkles className="w-[11px] h-[11px] text-white shrink-0" />
          <span className="text-[10px] font-extrabold tracking-[0.06em] text-white uppercase leading-none">
            {isRecommended
              ? `RECOMENDADO • ${targetBanca.toUpperCase()}`
              : guardian.archetype.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Ficha Tática Translúcida (Glass Panel Obsidian) */}
      <div
        className="rounded-[22px] border border-white/[0.12] p-4 flex flex-col gap-2.5"
        style={{ backgroundColor: 'rgba(15, 23, 42, 0.80)' }}
      >
        <div className="flex flex-col items-center gap-0.5 text-center">
          <h3 className="text-[22px] font-extrabold text-white tracking-[-0.02em] leading-tight">
            {guardian.emoji} {guardian.name}
          </h3>
          {isRecommended && (
            <span
              className="text-[11px] font-extrabold uppercase tracking-[0.08em]"
              style={{ color: accent }}
            >
              {guardian.archetype}
            </span>
          )}
          <p className="text-xs font-semibold text-slate-200">{guardian.superpower}</p>
        </div>

        <p className="text-xs font-medium italic text-slate-300 text-center leading-[17px]">
          {guardian.motto}
        </p>

        {/* Grade 2x2 compacta de atributos */}
        <div className="grid grid-cols-2 gap-2">
          {statItems.map((st) => (
            <div
              key={st.label}
              className="rounded-xl border border-white/[0.08] px-2.5 py-2 flex flex-col gap-1.5"
              style={{ backgroundColor: 'rgba(2, 6, 23, 0.48)' }}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-semibold text-slate-300">{st.label}</span>
                <span className="text-[11px] font-extrabold" style={{ color: st.color }}>
                  {st.value}%
                </span>
              </div>
              <div className="h-[5px] rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${st.value}%`, backgroundColor: st.color }}
                />
              </div>
            </div>
          ))}
        </div>

        <div
          className="flex items-center gap-2 rounded-xl border px-3 py-2"
          style={{
            backgroundColor: 'rgba(5, 150, 105, 0.16)',
            borderColor: 'rgba(52, 211, 153, 0.35)',
          }}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <p className="text-[11px] font-semibold text-emerald-200 leading-[15px]">
            {bonusText}
          </p>
        </div>
      </div>
    </div>
  );
};

interface GuardianThumbDockProps {
  selectedId: GuardianAnimalId;
  recommendedId: GuardianAnimalId;
  onSelect: (id: GuardianAnimalId) => void;
}

/**
 * Barra inferior estilo Thumb-Zone para seleção imediata em 1 clique.
 */
export const GuardianThumbDock: React.FC<GuardianThumbDockProps> = ({
  selectedId,
  recommendedId,
  onSelect,
}) => {
  return (
    <div
      className="rounded-2xl border border-white/10 py-2 px-1.5"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.88)' }}
    >
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto px-1 pb-0.5 no-scrollbar">
        {GUARDIAN_ANIMALS.map((g) => {
          const selected = selectedId === g.id;
          const isRec = recommendedId === g.id;
          const accent = GUARDIAN_ACCENT_HEX[g.id] || '#3B82F6';

          return (
            <button
              key={g.id}
              type="button"
              aria-label={`Selecionar ${g.name}`}
              aria-pressed={selected}
              onClick={() => onSelect(g.id)}
              className={`group shrink-0 flex flex-col items-center gap-1 py-1.5 px-2 min-w-[60px] rounded-[14px] transition-all cursor-pointer ${
                selected
                  ? 'bg-white/10'
                  : 'opacity-65 hover:opacity-95 hover:bg-white/[0.04]'
              }`}
            >
              <div className="relative w-12 h-12">
                <img
                  src={g.avatar3dUrl || `/images/avatars/${g.id}.webp`}
                  alt={g.name}
                  className="w-12 h-12 rounded-full object-cover bg-[#080C14] transition-all"
                  style={{
                    borderColor: selected ? accent : 'rgba(255, 255, 255, 0.22)',
                    borderWidth: selected ? '2.5px' : '1px',
                    borderStyle: 'solid',
                  }}
                />
                {isRec && (
                  <span
                    className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0F172A]"
                    title="Recomendado para sua banca"
                  />
                )}
              </div>
              <span
                className={`text-[10px] font-bold tracking-[0.02em] leading-none truncate max-w-[58px] ${
                  selected ? 'text-white' : 'text-slate-400'
                }`}
              >
                {g.name.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
