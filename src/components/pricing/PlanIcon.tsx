'use client';

import React, { useId } from 'react';
import type { SubscriptionPlan } from '@/lib/types';

export type PlanIconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type PlanIconVariant = 'badge' | 'icon';

export interface PlanVisualMeta {
  id: SubscriptionPlan;
  label: string;
  emblemName: string;
  badgeGradient: string;
  badgeBorder: string;
  badgeShadow: string;
  bannerLightClass: string;
  bannerDarkClass: string;
  titleColorClass: string;
}

export const PLAN_VISUAL_META: Record<SubscriptionPlan, PlanVisualMeta> = {
  aspirante: {
    id: 'aspirante',
    label: 'Visitante / Explorador',
    emblemName: 'Bússola Tática',
    badgeGradient: 'linear-gradient(135deg, #334155 0%, #1E293B 100%)',
    badgeBorder: 'rgba(148, 163, 184, 0.45)',
    badgeShadow: '0 6px 16px -4px rgba(15, 23, 42, 0.35)',
    bannerLightClass: 'bg-slate-50 border-slate-200',
    bannerDarkClass: 'dark:bg-slate-900/60 dark:border-slate-700/60',
    titleColorClass: 'text-slate-800 dark:text-slate-200',
  },
  lancamento: {
    id: 'lancamento',
    label: 'Passe Até a Prova',
    emblemName: 'Escudo Alvo R$ 97',
    badgeGradient: 'linear-gradient(135deg, #EA580C 0%, #F59E0B 100%)',
    badgeBorder: 'rgba(254, 215, 170, 0.65)',
    badgeShadow: '0 8px 20px -4px rgba(234, 88, 12, 0.45)',
    bannerLightClass: 'bg-orange-50/90 border-orange-200',
    bannerDarkClass: 'dark:bg-orange-950/30 dark:border-orange-500/35',
    titleColorClass: 'text-orange-800 dark:text-orange-300',
  },
  pro: {
    id: 'pro',
    label: 'Plano PRO',
    emblemName: 'Núcleo Cognitivo',
    badgeGradient: 'linear-gradient(135deg, #4338CA 0%, #2563EB 55%, #06B6D4 100%)',
    badgeBorder: 'rgba(165, 180, 252, 0.55)',
    badgeShadow: '0 8px 20px -4px rgba(67, 56, 202, 0.45)',
    bannerLightClass: 'bg-indigo-50/90 border-indigo-200',
    bannerDarkClass: 'dark:bg-indigo-950/30 dark:border-indigo-500/35',
    titleColorClass: 'text-indigo-800 dark:text-indigo-300',
  },
  elite: {
    id: 'elite',
    label: 'VIP Elite',
    emblemName: 'Diamante Imperial',
    badgeGradient: 'linear-gradient(135deg, #B45309 0%, #F59E0B 55%, #FBBF24 100%)',
    badgeBorder: 'rgba(253, 230, 138, 0.7)',
    badgeShadow: '0 8px 20px -4px rgba(217, 119, 6, 0.45)',
    bannerLightClass: 'bg-amber-50/90 border-amber-200',
    bannerDarkClass: 'dark:bg-amber-950/30 dark:border-amber-500/35',
    titleColorClass: 'text-amber-900 dark:text-amber-300',
  },
  black: {
    id: 'black',
    label: 'Membro Vitalício Black',
    emblemName: 'Coroa Soberana Fênix',
    badgeGradient: 'linear-gradient(135deg, #090D16 0%, #1E293B 65%, #3B270C 100%)',
    badgeBorder: 'rgba(251, 191, 36, 0.85)',
    badgeShadow: '0 8px 22px -4px rgba(245, 158, 11, 0.45)',
    bannerLightClass: 'bg-slate-950 border-amber-400/70 text-white preserve-dark',
    bannerDarkClass: 'dark:bg-slate-950 dark:border-amber-400/60',
    titleColorClass: 'text-amber-300',
  },
};

const SIZE_MAP: Record<PlanIconSize, { box: string; svg: number; radius: string }> = {
  xs: { box: 'w-6 h-6', svg: 15, radius: 'rounded-lg' },
  sm: { box: 'w-8 h-8', svg: 20, radius: 'rounded-xl' },
  md: { box: 'w-10 h-10', svg: 24, radius: 'rounded-xl' },
  lg: { box: 'w-12 h-12', svg: 28, radius: 'rounded-2xl' },
  xl: { box: 'w-14 h-14', svg: 34, radius: 'rounded-2xl' },
};

interface PlanIconProps {
  plan: SubscriptionPlan;
  size?: PlanIconSize;
  variant?: PlanIconVariant;
  className?: string;
  decorative?: boolean;
}

/**
 * Emblemas vetoriais exclusivos para cada plano do Argus:
 * - aspirante: Bússola Tática (Slate/Ciano)
 * - lancamento: Escudo Alvo / Passe Até a Prova R$ 97 (Laranja/Âmbar)
 * - pro: Hexágono Neural & Raio Cognitivo (Índigo/Azul/Ciano)
 * - elite: Diamante Imperial Lapidado & Estrela (Ouro/Âmbar)
 * - black: Coroa Soberana 24k sobre Arco Fênix em Obsidian (Preto/Ouro)
 */
export const PlanIcon: React.FC<PlanIconProps> = ({
  plan,
  size = 'md',
  variant = 'badge',
  className = '',
  decorative = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const meta = PLAN_VISUAL_META[plan] || PLAN_VISUAL_META.pro;
  const dims = SIZE_MAP[size];

  const renderSvg = () => {
    const commonProps = {
      width: dims.svg,
      height: dims.svg,
      viewBox: '0 0 32 32',
      fill: 'none',
      xmlns: 'http://www.w3.org/2000/svg',
      className: 'plan-icon-svg shrink-0',
      'aria-hidden': decorative || undefined,
      role: decorative ? undefined : ('img' as const),
      'aria-label': decorative ? undefined : `Ícone do plano ${meta.label}`,
    };

    switch (plan) {
      case 'aspirante':
        return (
          <svg {...commonProps}>
            <circle cx="16" cy="16" r="11.5" stroke="#CBD5E1" strokeWidth="1.8" strokeOpacity="0.85" />
            <circle cx="16" cy="16" r="8" stroke="#38BDF8" strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.6" />
            <path d="M16 5.5L19.4 15.2L16 16.8L12.6 15.2L16 5.5Z" fill="#38BDF8" />
            <path d="M16 26.5L12.6 16.8L16 15.2L19.4 16.8L16 26.5Z" fill="#F8FAFC" fillOpacity="0.9" />
            <circle cx="16" cy="16" r="2.1" fill="#0F172A" stroke="#F8FAFC" strokeWidth="1.4" />
          </svg>
        );

      case 'lancamento':
        return (
          <svg {...commonProps}>
            <defs>
              <linearGradient id={`pass-${uid}`} x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#FEF08A" />
              </linearGradient>
            </defs>
            {/* Escudo / Passe recortado com mira de precisão */}
            <path
              d="M16 3.5L26 7.5V15.4C26 21.7 21.7 26.7 16 28.8C10.3 26.7 6 21.7 6 15.4V7.5L16 3.5Z"
              fill={`url(#pass-${uid})`}
              fillOpacity="0.18"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="15.5" r="5.5" stroke="#FFFFFF" strokeWidth="1.9" />
            <path d="M16 7.8V11.2M16 19.8V23.2M8.3 15.5H11.7M20.3 15.5H23.7" stroke="#FEF08A" strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="16" cy="15.5" r="2.2" fill="#FEF08A" />
          </svg>
        );

      case 'pro':
        return (
          <svg {...commonProps}>
            <defs>
              <linearGradient id={`pro-bolt-${uid}`} x1="11" y1="6" x2="21" y2="26" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#67E8F9" />
              </linearGradient>
            </defs>
            {/* Hexágono Cognitivo + Raio de Velocidade IA */}
            <path
              d="M16 3.2L26.6 9.3V21.7L16 27.8L5.4 21.7V9.3L16 3.2Z"
              fill="#FFFFFF"
              fillOpacity="0.14"
              stroke="#E0E7FF"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M17.8 7.5L10.8 16.8H15.6L14.1 24.5L21.5 14.8H16.6L17.8 7.5Z"
              fill={`url(#pro-bolt-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            <circle cx="24" cy="8.5" r="1.5" fill="#67E8F9" />
            <circle cx="8" cy="23" r="1.3" fill="#A5B4FC" />
          </svg>
        );

      case 'elite':
        return (
          <svg {...commonProps}>
            <defs>
              <linearGradient id={`elite-gem-${uid}`} x1="6" y1="6" x2="26" y2="27" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#FEF3C7" />
                <stop offset="100%" stopColor="#FDE68A" />
              </linearGradient>
            </defs>
            {/* Diamante Imperial Lapidado com Brilho de Alta Performance */}
            <path
              d="M10.2 6.5H21.8L27.5 13.4L16 26.8L4.5 13.4L10.2 6.5Z"
              fill={`url(#elite-gem-${uid})`}
              fillOpacity="0.22"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M4.8 13.4H27.2M10.5 6.8L12.6 13.4L16 26.2L19.4 13.4L21.5 6.8"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M16 10.2L17.2 12.2L16 14.2L14.8 12.2L16 10.2Z" fill="#FFFFFF" />
            <path d="M25.5 4.2L26.1 5.7L27.6 6.3L26.1 6.9L25.5 8.4L24.9 6.9L23.4 6.3L24.9 5.7L25.5 4.2Z" fill="#FEF9C3" />
          </svg>
        );

      case 'black':
      default:
        return (
          <svg {...commonProps}>
            <defs>
              <linearGradient id={`black-crown-${uid}`} x1="5" y1="6" x2="27" y2="25" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="50%" stopColor="#FBBF24" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>
            {/* Coroa Soberana 24k + Arco Fênix Perpétuo */}
            <path
              d="M5.5 20.5L7.6 10.2L12.8 14.8L16 7.8L19.2 14.8L24.4 10.2L26.5 20.5H5.5Z"
              fill={`url(#black-crown-${uid})`}
              stroke="#FEF9C3"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <rect x="6.2" y="22.4" width="19.6" height="2.6" rx="1.3" fill="#FBBF24" />
            {/* Gema Central Diamante & Pontas da Coroa */}
            <circle cx="16" cy="6.2" r="1.6" fill="#FEF08A" />
            <circle cx="7.2" cy="8.8" r="1.2" fill="#FDE047" />
            <circle cx="24.8" cy="8.8" r="1.2" fill="#FDE047" />
            <path d="M16 13.8L17.6 16.5L16 18.8L14.4 16.5L16 13.8Z" fill="#090D16" stroke="#FEF9C3" strokeWidth="0.8" />
          </svg>
        );
    }
  };

  if (variant === 'icon') {
    return (
      <span
        data-plan-icon={plan}
        className={`inline-flex items-center justify-center shrink-0 ${className}`}
      >
        {renderSvg()}
      </span>
    );
  }

  return (
    <div
      data-plan-icon={plan}
      style={{
        background: meta.badgeGradient,
        borderColor: meta.badgeBorder,
        boxShadow: meta.badgeShadow,
      }}
      className={`plan-icon-badge preserve-dark ${dims.box} ${dims.radius} border flex items-center justify-center shrink-0 select-none ${className}`}
      title={`${meta.label} — ${meta.emblemName}`}
    >
      {renderSvg()}
    </div>
  );
};

export default PlanIcon;
