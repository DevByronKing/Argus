'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Film,
  Grid,
  Layers,
  Moon,
  Sun,
} from 'lucide-react';
import { READY_CAROUSELS, READY_REELS, CarouselSlideData, ReadyCarousel } from '@/lib/marketingStudioData';
import { downloadAllSlidesAsPng, downloadSlideAsPng } from '@/lib/carouselPngExporter';
import { CarouselPreviewCard } from './CarouselPreviewCard';
import { ReelsTeleprompterPanel } from './ReelsTeleprompterPanel';

export const CarouselReelsStudio: React.FC = () => {
  const [mode, setMode] = useState<'carousels' | 'reels'>('carousels');
  const [carousels, setCarousels] = useState<ReadyCarousel[]>(() => READY_CAROUSELS);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [gridView, setGridView] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [reelIdx, setReelIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const carousel = carousels[selectedIdx] || carousels[0];
  const slide = carousel.slides[slideIdx] || carousel.slides[0];

  const handleUpdateSlide = (sIndex: number, patch: Partial<CarouselSlideData>) => {
    setCarousels((prev) =>
      prev.map((c, cIdx) =>
        cIdx !== selectedIdx
          ? c
          : {
              ...c,
              slides: c.slides.map((s, idx) => (idx === sIndex ? { ...s, ...patch } : s)),
            }
      )
    );
  };

  const handleDownloadOne = async () => {
    setIsExporting(true);
    try {
      await downloadSlideAsPng(slide, carousel.slides.length, theme, carousel.id);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadAll = async () => {
    setIsExporting(true);
    try {
      await downloadAllSlidesAsPng(carousel, theme);
    } finally {
      setIsExporting(false);
    }
  };

  const copyText = (id: string, text: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {}
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900">
              <ArrowLeft className="w-4 h-4" />
              <span>Site</span>
            </Link>
            <h1 className="text-sm sm:text-base font-extrabold">Estúdio de Carrosséis (1080×1350 PNG) &amp; Reels — @argus_edu</h1>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setMode('carousels')} className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${mode === 'carousels' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700'}`}>
              <Layers className="w-3.5 h-3.5" />
              <span>Carrosséis ({carousels.length})</span>
            </button>
            <button type="button" onClick={() => setMode('reels')} className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${mode === 'reels' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700'}`}>
              <Film className="w-3.5 h-3.5" />
              <span>Reels ({READY_REELS.length})</span>
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {mode === 'carousels' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
                <p className="text-xs font-bold uppercase text-slate-500">1. Escolha o Carrossel (8 Slides • Logo Oficial)</p>
                {carousels.map((c, idx) => (
                  <button key={c.id} type="button" onClick={() => { setSelectedIdx(idx); setSlideIdx(0); }} className={`w-full p-3 rounded-xl border text-left cursor-pointer ${selectedIdx === idx ? 'border-indigo-600 bg-indigo-50/70' : 'border-slate-200 hover:bg-slate-50'}`}>
                    <p className="text-xs font-bold text-slate-900">{c.title}</p>
                    <p className="text-[11px] text-slate-500">{c.targetAudience}</p>
                  </button>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2.5">
                <p className="text-xs font-bold uppercase text-slate-500">2. Baixar Imagens Separadas (1080×1350 PNG)</p>
                <button type="button" disabled={isExporting} onClick={handleDownloadAll} className="w-full py-3 px-4 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50">
                  <Download className="w-4 h-4" />
                  <span>{isExporting ? 'Gerando PNGs...' : `Baixar Todos os ${carousel.slides.length} Slides em PNG (1080×1350)`}</span>
                </button>
                <button type="button" disabled={isExporting} onClick={handleDownloadOne} className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar Apenas o Slide {slideIdx + 1} em PNG</span>
                </button>
                <p className="text-[11px] text-slate-500">
                  Saem 8 imagens individuais em <strong>1080×1350px tela cheia</strong> (sem borda preta externa e com a logo oficial do Argus).
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-500">3. Legenda + Hashtags</span>
                  <button type="button" onClick={() => copyText('cap', carousel.caption)} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
                    {copiedId === 'cap' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'cap' ? 'Copiada!' : 'Copiar'}</span>
                  </button>
                </div>
                <pre className="whitespace-pre-wrap text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 font-sans">{carousel.caption}</pre>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col items-center space-y-4">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{theme === 'dark' ? 'Papel Frio' : 'Obsidian Escuro'}</span>
                </button>
                <button type="button" onClick={() => setGridView(!gridView)} className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                  <Grid className="w-3.5 h-3.5" />
                  <span>{gridView ? 'Ver 1 Slide (4:5)' : `Ver Grade (${carousel.slides.length} Slides)`}</span>
                </button>
                {!gridView && (
                  <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
                    <button type="button" onClick={() => setSlideIdx((p) => Math.max(0, p - 1))} disabled={slideIdx === 0} className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer"><ArrowLeft className="w-4 h-4" /></button>
                    <span className="px-2 text-xs font-bold">{slideIdx + 1} / {carousel.slides.length}</span>
                    <button type="button" onClick={() => setSlideIdx((p) => Math.min(carousel.slides.length - 1, p + 1))} disabled={slideIdx === carousel.slides.length - 1} className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer"><ArrowRight className="w-4 h-4" /></button>
                  </div>
                )}
              </div>

              {gridView ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {carousel.slides.map((s, idx) => (
                    <CarouselPreviewCard key={s.slideNumber} slide={s} totalSlides={carousel.slides.length} slideTheme={theme} compact onUpdateSlide={(patch) => handleUpdateSlide(idx, patch)} />
                  ))}
                </div>
              ) : (
                <CarouselPreviewCard slide={slide} totalSlides={carousel.slides.length} slideTheme={theme} onUpdateSlide={(patch) => handleUpdateSlide(slideIdx, patch)} />
              )}
            </div>
          </div>
        ) : (
          <ReelsTeleprompterPanel reels={READY_REELS} selectedIdx={reelIdx} onSelect={setReelIdx} copiedId={copiedId} onCopy={copyText} />
        )}
      </main>
    </div>
  );
};
