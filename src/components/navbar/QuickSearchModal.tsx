'use client';

import React, { useEffect, useRef } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';

interface NavTabItem {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
  badge: string | null;
  category: string;
  hotkey: string | null;
}

interface QuickSearchModalProps {
  isOpen: boolean;
  isLight: boolean;
  activeTab: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  tabs: NavTabItem[];
  onSelectTab: (tabId: string) => void;
  onClose: () => void;
}

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  isOpen,
  isLight,
  activeTab,
  searchQuery,
  onSearchChange,
  tabs,
  onSelectTab,
  onClose,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const q = searchQuery.trim().toLowerCase();
  const matches = tabs.filter(
    (t) =>
      !q ||
      t.label.toLowerCase().includes(q) ||
      t.desc.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida de abas e ferramentas"
      className="fixed inset-0 z-[140] bg-slate-950/50 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-3 animate-fadeIn"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-[#0c1322] border-slate-700 text-white'
        }`}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200/80 dark:border-white/10">
          <Search className="w-4 h-4 text-indigo-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && matches[0]) {
                onSelectTab(matches[0].id);
              }
            }}
            placeholder="Ir para qualquer aba... (ex: Simulador, Erros, Edital, Redação, Leis)"
            className="flex-1 bg-transparent text-sm font-medium focus:outline-none placeholder:text-slate-400"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400">
            ESC
          </kbd>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 cursor-pointer"
            aria-label="Fechar busca"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2 space-y-1">
          {matches.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              Nenhuma ferramenta encontrada para &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            matches.map((item) => {
              const Icon = item.icon;
              const isCurrent = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-xl text-left transition-colors cursor-pointer group ${
                    isCurrent
                      ? isLight
                        ? 'bg-indigo-50 text-indigo-900 border border-indigo-200'
                        : 'bg-indigo-500/20 text-white border border-indigo-500/40'
                      : isLight
                      ? 'hover:bg-slate-100 text-slate-800'
                      : 'hover:bg-white/10 text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-xl shrink-0 ${
                        isCurrent
                          ? 'bg-indigo-600 text-white'
                          : isLight
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold truncate">{item.label}</span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
