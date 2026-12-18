'use client';

import React from 'react';
import { Bookmark } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { CarouselSlideData } from '@/lib/marketingStudioData';

interface CarouselPreviewCardProps {
  slide: CarouselSlideData;
  totalSlides: number;
  slideTheme: 'dark' | 'light';
  compact?: boolean;
  onUpdateSlide?: (patch: Partial<CarouselSlideData>) => void;
}

export const CarouselPreviewCard: React.FC<CarouselPreviewCardProps> = ({
  slide,
  totalSlides,
  slideTheme,
  compact = false,
  onUpdateSlide,
}) => {
  const isDark = slideTheme === 'dark';
  const kind = slide.kind || (slide.examQuote ? 'trap' : 'cover');
  const numStr = `${String(slide.slideNumber).padStart(2, '0')}/${String(totalSlides).padStart(2, '0')}`;

  return (
    <div
      style={compact ? { width: '324px', height: '405px' } : { width: '432px', height: '540px' }}
      className={`relative overflow-hidden shadow-2xl ${compact ? 'p-5' : 'p-7'} flex flex-col justify-between select-text border ${
        isDark
          ? 'bg-[#080C14] text-white border-slate-800'
          : 'bg-[#F8FAFC] text-slate-900 border-slate-200'
      }`}
    >
      {isDark && (
        <div
          className="absolute -top-20 -right-16 w-60 h-60 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(67,56,202,0.28) 0%, transparent 72%)',
          }}
        />
      )}

      <div className="relative z-10 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BrandLogo size={compact ? 24 : 30} />
            <div className="leading-tight">
              <p className="text-xs font-extrabold tracking-tight">Argus</p>
              <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>@argus_edu</p>
            </div>
          </div>
          <span className={`text-[11px] font-mono font-bold ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            {numStr}
          </span>
        </div>

        <span
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => onUpdateSlide?.({ tag: e.currentTarget.textContent || slide.tag })}
          className={`inline-block text-[9.5px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg outline-none ${
            isDark
              ? 'bg-indigo-500/16 text-indigo-200 border border-indigo-400/35'
              : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
          }`}
        >
          {slide.tag}
        </span>
      </div>

      <div className="relative z-10 my-auto py-2 space-y-2.5">
        {kind === 'trap' ? (
          <>
            <div
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => onUpdateSlide?.({ examQuote: (e.currentTarget.textContent || '').replace(/^✕\s*Na Prova:\s*/i, '') })}
              className={`p-3 rounded-xl text-[11.5px] font-semibold leading-snug border outline-none ${isDark ? 'bg-rose-950/45 border-rose-500/80 text-rose-200' : 'bg-rose-50 border-rose-400 text-rose-900'}`}
            >
              <strong className={isDark ? 'text-rose-400' : 'text-rose-700'}>✕ Na Prova: </strong>
              {slide.examQuote}
            </div>
            <div className="space-y-1">
              <p className={`text-[10px] font-extrabold uppercase tracking-wide ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
                ⚠ {slide.trapTitle || 'A ARMADILHA DA BANCA:'}
              </p>
              <p
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => onUpdateSlide?.({ body: e.currentTarget.textContent || slide.body })}
                className={`text-[11.5px] leading-relaxed outline-none ${isDark ? 'text-slate-200' : 'text-slate-700'}`}
              >
                {slide.body}
              </p>
            </div>
            {slide.legalBase && (
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => onUpdateSlide?.({ legalBase: (e.currentTarget.textContent || '').replace(/^⚖\s*Base Legal:\s*/i, '') })}
                className={`p-3 rounded-xl text-[11px] font-semibold leading-snug border outline-none ${isDark ? 'bg-emerald-950/45 border-emerald-500/80 text-emerald-200' : 'bg-emerald-50 border-emerald-400 text-emerald-900'}`}
              >
                <strong className={isDark ? 'text-emerald-400' : 'text-emerald-700'}>⚖ Base Legal: </strong>
                {slide.legalBase}
              </div>
            )}
          </>
        ) : kind === 'comparison' ? (
          <>
            <h2 contentEditable suppressContentEditableWarning onBlur={(e) => onUpdateSlide?.({ headline: e.currentTarget.textContent || slide.headline })} className="text-xl font-extrabold leading-tight outline-none">
              {slide.headline}
            </h2>
            <p contentEditable suppressContentEditableWarning onBlur={(e) => onUpdateSlide?.({ body: e.currentTarget.textContent || slide.body })} className={`text-xs leading-relaxed outline-none ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              {slide.body}
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900/80 border-slate-700' : 'bg-slate-100 border-slate-300'}`}>
                <p className="text-[10px] font-bold opacity-80">{slide.leftCompare?.title}</p>
                <p className="text-sm font-extrabold mt-1 opacity-75">{slide.leftCompare?.metric}</p>
                <p className="text-[10px] opacity-60">{slide.leftCompare?.sub}</p>
              </div>
              <div className={`p-3 rounded-xl border ${isDark ? 'bg-emerald-950/45 border-emerald-500/80 text-emerald-300' : 'bg-emerald-50 border-emerald-500 text-emerald-900'}`}>
                <p className="text-[10px] font-bold">{slide.rightCompare?.title}</p>
                <p className="text-sm font-extrabold mt-1">✓ {slide.rightCompare?.metric}</p>
                <p className="text-[10px] opacity-85">{slide.rightCompare?.sub}</p>
              </div>
            </div>
          </>
        ) : kind === 'features' ? (
          <>
            <h2 contentEditable suppressContentEditableWarning onBlur={(e) => onUpdateSlide?.({ headline: e.currentTarget.textContent || slide.headline })} className="text-xl font-extrabold leading-tight outline-none">
              {slide.headline}
            </h2>
            <div className="space-y-1.5 pt-1">
              {(slide.bullets || []).map((b, i) => (
                <div key={i} className={`px-3 py-2 rounded-xl border text-[11px] font-semibold leading-snug ${isDark ? 'bg-slate-900/70 border-indigo-500/25 text-slate-100' : 'bg-white border-slate-200 text-slate-800'}`}>
                  <span className="text-emerald-400 font-black mr-1.5">✓</span>
                  {b}
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2 contentEditable suppressContentEditableWarning onBlur={(e) => onUpdateSlide?.({ headline: e.currentTarget.textContent || slide.headline })} className={`${compact ? 'text-xl' : 'text-[25px]'} font-black leading-[1.14] tracking-tight outline-none`}>
              {slide.headline}
            </h2>
            <p contentEditable suppressContentEditableWarning onBlur={(e) => onUpdateSlide?.({ body: e.currentTarget.textContent || slide.body })} className={`text-xs sm:text-[13px] leading-relaxed outline-none pt-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              {slide.body}
            </p>
            {slide.alertBadge && (
              <span className={`inline-block mt-2 text-[10px] font-extrabold px-2.5 py-1 rounded-lg border ${isDark ? 'bg-amber-500/15 border-amber-400/40 text-amber-300' : 'bg-amber-50 border-amber-300 text-amber-800'}`}>
                ⚠ {slide.alertBadge}
              </span>
            )}
            {slide.ctaButton && (
              <div className="pt-2">
                <span className="inline-block px-4 py-2.5 rounded-xl bg-indigo-700 border border-indigo-400 text-white text-xs font-extrabold shadow-md">
                  {slide.ctaButton}
                </span>
              </div>
            )}
          </>
        )}
      </div>

      <div className={`relative z-10 pt-2.5 border-t flex items-center justify-between text-[10.5px] font-bold ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
        <span>{slide.slideNumber === 1 ? `Deslize para ver • ${numStr}` : 'Argus • @argus_edu'}</span>
        <span className={`inline-flex items-center gap-1 ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
          {slide.saveHint ? (
            <><Bookmark className="w-3 h-3" /><span>{slide.saveHint}</span></>
          ) : (
            <span>{slide.slideNumber < totalSlides ? 'Deslize →' : 'Link na bio ↗'}</span>
          )}
        </span>
      </div>
    </div>
  );
};
