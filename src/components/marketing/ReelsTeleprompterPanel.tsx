'use client';

import React from 'react';
import { Check, Copy } from 'lucide-react';
import { ReadyReelScript } from '@/lib/marketingStudioData';

interface ReelsTeleprompterPanelProps {
  reels: ReadyReelScript[];
  selectedIdx: number;
  onSelect: (idx: number) => void;
  copiedId: string | null;
  onCopy: (id: string, text: string) => void;
}

export const ReelsTeleprompterPanel: React.FC<ReelsTeleprompterPanelProps> = ({
  reels,
  selectedIdx,
  onSelect,
  copiedId,
  onCopy,
}) => {
  const currentReel = reels[selectedIdx] || reels[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-4 space-y-2.5 bg-white p-5 rounded-2xl border border-slate-200">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          Escolha o Roteiro de Reel (30–35s)
        </p>
        {reels.map((r, idx) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onSelect(idx)}
            className={`w-full p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
              selectedIdx === idx ? 'border-indigo-600 bg-indigo-50/70' : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <p className="text-xs font-bold text-slate-900">{r.title}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {r.duration} • Foco: {r.targetBanca}
            </p>
          </button>
        ))}
      </div>

      <div className="lg:col-span-8 space-y-5">
        <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-indigo-700">
                {currentReel.duration} • {currentReel.targetBanca}
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">{currentReel.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => onCopy('teleprompter', currentReel.teleprompterFullText)}
              className="px-3.5 py-2 rounded-xl bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {copiedId === 'teleprompter' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'teleprompter' ? 'Fala Copiada!' : 'Copiar Fala para Teleprompter'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
              <p className="font-extrabold text-rose-800 uppercase">0–3s • Gancho Inicial</p>
              <p className="text-slate-800 leading-relaxed">{currentReel.hook0to3s}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-extrabold text-slate-700 uppercase">3–20s • Tela Real a Gravar</p>
              <p className="text-slate-700 leading-relaxed">{currentReel.screenAction3to20s}</p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
              <p className="font-extrabold text-emerald-800 uppercase">20–28s • Virada e Prova</p>
              <p className="text-slate-800 leading-relaxed">{currentReel.turn20to28s}</p>
            </div>
            <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 space-y-1">
              <p className="font-extrabold text-indigo-800 uppercase">28–35s • Chamada (CTA)</p>
              <p className="text-slate-800 leading-relaxed">{currentReel.cta28to35s}</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              Texto Contínuo para Teleprompter (CapCut / Instagram Edits):
            </p>
            <p className="text-sm leading-relaxed text-slate-100">{currentReel.teleprompterFullText}</p>
          </div>

          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">Legenda Pronta do Reel:</span>
              <button
                type="button"
                onClick={() => onCopy('reel-caption', currentReel.caption)}
                className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
              >
                {copiedId === 'reel-caption' ? 'Copiada!' : 'Copiar legenda'}
              </button>
            </div>
            <pre className="whitespace-pre-wrap text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200 font-sans">
              {currentReel.caption}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
