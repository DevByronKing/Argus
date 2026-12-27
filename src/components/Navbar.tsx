'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Compass,
  ScrollText,
  CalendarClock,
  Crosshair,
  ShieldAlert,
  ShieldCheck,
  Scale,
  Feather,
  Activity,
  Sun,
  Moon,
  Flame, 
  Crown,
  Zap,
  Sparkles,
  BrainCircuit,
  X,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  BookCheck,
  Microscope,
  Layers,
  Database,
  Radar,
  Settings,
  HelpCircle,
  CreditCard,
  BookOpen,
  Search,
  Check,
  Sparkle,
  Gift
} from 'lucide-react';
import { SubscriptionPlan, StudentProfile } from '@/lib/types';
import { GUARDIAN_ANIMALS } from '@/lib/guardianAnimals';
import { BrandLogo } from './BrandLogo';
import { GoogleIcon } from './GoogleSignInButton';
import { useAuthStore } from '@/store/useAuthStore';
import { performFullSignOut } from '@/lib/signOut';
import { PlanIcon } from './pricing/PlanIcon';
import { buildNavTabs, buildPillarsConfig } from './navbar/navbarConfig';
import { QuickSearchModal } from './navbar/QuickSearchModal';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  streakDays: number;
  plan: SubscriptionPlan;
  onOpenPricing: () => void;
  selectedExamTitle?: string;
  pendingMistakesCount?: number;
  onOpenCopilot?: () => void;
  isSupabaseConfigured?: boolean;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
  studentProfile?: StudentProfile;
  onOpenProfile?: () => void;
  onOpenAuth?: () => void;
  onOpenAdminIngest?: () => void;
  isServerVerifiedAdmin?: boolean;
  onOpenSettings?: () => void;
  onOpenFlashChallenge?: () => void;
  onOpenReferral?: () => void;
  navMode?: 'sidebar' | 'megamenu' | 'dock';
  setNavMode?: (mode: 'sidebar' | 'megamenu' | 'dock') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  streakDays,
  plan,
  onOpenPricing,
  selectedExamTitle,
  pendingMistakesCount = 0,
  onOpenCopilot,
  isSupabaseConfigured = false,
  theme = 'dark',
  onToggleTheme,
  studentProfile,
  onOpenProfile,
  onOpenAuth,
  onOpenAdminIngest,
  isServerVerifiedAdmin = false,
  onOpenSettings,
  onOpenFlashChallenge,
  onOpenReferral,
  navMode = 'dock',
  setNavMode,
}) => {
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [openPillar, setOpenPillar] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { user } = useAuthStore();
  const isGoogleConnected = Boolean(user && user.id !== 'usr_default_demo' && !user.email.includes('argus.app.br') && !user.email.includes('learningai.com.br'));

  const megaMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const pillarMenuRef = useRef<HTMLDivElement>(null);
  const mobilePillarMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const closePillarTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openPillarWithIntent = (key: string) => {
    if (closePillarTimerRef.current) {
      clearTimeout(closePillarTimerRef.current);
      closePillarTimerRef.current = null;
    }
    setOpenPillar(key);
  };

  const scheduleClosePillar = () => {
    if (closePillarTimerRef.current) clearTimeout(closePillarTimerRef.current);
    closePillarTimerRef.current = setTimeout(() => {
      setOpenPillar(null);
    }, 150);
  };

  const currentGuardian = GUARDIAN_ANIMALS.find((a) => a.id === studentProfile?.guardianAnimalId) || GUARDIAN_ANIMALS[0];

  const navTabs = buildNavTabs(pendingMistakesCount);
  const activeTabInfo = navTabs.find((t) => t.id === activeTab) || navTabs[0];
  const PILLARS_CONFIG = buildPillarsConfig(pendingMistakesCount);
  const currentPillar = PILLARS_CONFIG.find((p) => p.items.some((i) => i.id === activeTab));

  // Fechar Menus ao clicar fora ou ao apertar Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const targetNode = e.target as Node;
      const clickedDesktopPillar = Boolean(pillarMenuRef.current?.contains(targetNode));
      const clickedMobilePillar = Boolean(mobilePillarMenuRef.current?.contains(targetNode));
      if (!clickedDesktopPillar && !clickedMobilePillar) {
        setOpenPillar(null);
      }
      if (megaMenuRef.current && !megaMenuRef.current.contains(targetNode)) {
        setIsMegaMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(targetNode)) {
        setIsUserMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsMegaMenuOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setOpenPillar(null);
        setIsMegaMenuOpen(false);
        setIsUserMenuOpen(false);
      }
    };

    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Focar o campo de busca quando o mega-menu for aberto
  useEffect(() => {
    if (isMegaMenuOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery('');
    }
  }, [isMegaMenuOpen]);

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsMegaMenuOpen(false);
    setOpenPillar(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isLight = theme === 'light';

  const planMeta = (() => {
    switch (plan) {
      case 'lancamento':
        return {
          shortLabel: 'PASSE R$ 97',
          fullLabel: 'PASSE R$ 97 (ATÉ A PROVA)',
          badgeClass: isLight
            ? 'bg-orange-50 text-orange-700 border-orange-300'
            : 'bg-orange-500/20 text-orange-300 border-orange-500/40',
        };
      case 'pro':
        return {
          shortLabel: 'PRO',
          fullLabel: 'ASSINATURA PRO ATIVA',
          badgeClass: isLight
            ? 'bg-blue-50 text-blue-700 border-blue-200'
            : 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        };
      case 'elite':
        return {
          shortLabel: 'VIP',
          fullLabel: 'ASSINATURA VIP ELITE',
          badgeClass: isLight
            ? 'bg-amber-50 text-amber-800 border-amber-300'
            : 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        };
      case 'black':
        return {
          shortLabel: 'VITALÍCIO',
          fullLabel: 'VITALÍCIO BLACK',
          badgeClass: isLight
            ? 'bg-slate-900 text-amber-300 border-amber-500/60'
            : 'bg-amber-500/25 text-amber-200 border-amber-400/50',
        };
      default:
        return {
          shortLabel: 'VISITANTE',
          fullLabel: 'SELECIONE SEU PLANO',
          badgeClass: isLight
            ? 'bg-slate-100 text-slate-700 border-slate-300'
            : 'bg-slate-800 text-slate-300 border-slate-700',
        };
    }
  })();

  const filteredTabs = navTabs.filter((t) => 
    t.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const highPerfTabs = filteredTabs.filter((t) => t.category === 'Alta Performance');
  const prepTabs = filteredTabs.filter((t) => t.category === 'Preparação & Editais');
  const systemTabs = filteredTabs.filter((t) => t.category === 'Sistema' || t.category === 'Geral');

  return (
    <>
      <header className={`sticky top-0 z-40 w-full border-b transition-colors duration-300 overflow-visible ${
        isLight 
          ? 'bg-white/95 border-slate-200 backdrop-blur-xl shadow-xs' 
          : 'bg-[#090D16]/95 border-slate-800 dark:border-white/10 backdrop-blur-2xl'
      }`}>
        <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">
          
          {/* Header Row: Altura calibrada de 64px, zero transbordamento ou colisão horizontal */}
          <div className="flex items-center justify-between h-16 gap-2 sm:gap-3 min-w-0">
            
            {/* Lado Esquerdo: Marca Argus (sempre íntegra, nunca comprimida) */}
            <div className="flex items-center gap-2 shrink-0">
              <div
                className="flex items-center gap-2 cursor-pointer select-none shrink-0"
                onClick={() => handleTabClick('landing')}
                title="Ir para o início"
              >
                <BrandLogo size={36} showGlow />
                <span className={`text-base sm:text-lg font-black tracking-tight whitespace-nowrap transition-colors ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}>
                  Argus
                </span>
              </div>
            </div>

            {/* Centro: Seletor de Abas Segmentado (Trilho Leve rounded-full + Hover Intent 150ms) */}
            <div className="hidden lg:flex items-center gap-1.5 shrink-0" ref={pillarMenuRef}>
              <nav
                className={`flex items-center gap-0.5 p-1 rounded-full border transition-colors ${
                  isLight
                    ? 'bg-slate-100/95 border-slate-200/90 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)]'
                    : 'bg-slate-900/90 border-white/10 shadow-inner'
                }`}
                aria-label="Navegação Principal dos Pilares da Aprovação"
              >
                <button
                  type="button"
                  onClick={() => handleTabClick('landing')}
                  className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer select-none whitespace-nowrap ${
                    activeTab === 'landing'
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm shadow-indigo-600/25'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-950 hover:bg-white/90'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                  title="Página Inicial"
                  aria-label="Ir para Página Inicial"
                >
                  <Compass className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'landing' ? 'text-white' : isLight ? 'text-slate-500' : 'text-slate-400'}`} />
                  <span>Início</span>
                </button>

                {PILLARS_CONFIG.map((pillar) => {
                  const isPillarActive = currentPillar?.key === pillar.key;
                  const isDropdownOpen = openPillar === pillar.key;
                  const PillarIcon = pillar.icon;
                  const hasPendingErrors = pillar.key.toLowerCase() === 'praticar' && pendingMistakesCount > 0;

                  return (
                    <div
                      key={pillar.key}
                      className="relative"
                      onMouseEnter={() => openPillarWithIntent(pillar.key)}
                      onMouseLeave={scheduleClosePillar}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (closePillarTimerRef.current) clearTimeout(closePillarTimerRef.current);
                          setOpenPillar((prev) => (prev === pillar.key ? null : pillar.key));
                        }}
                        className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer select-none whitespace-nowrap ${
                          isPillarActive
                            ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm shadow-indigo-600/25'
                            : isDropdownOpen
                            ? isLight
                              ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200'
                              : 'bg-slate-800 text-cyan-300 ring-1 ring-white/15'
                            : isLight
                            ? 'text-slate-600 hover:text-slate-950 hover:bg-white/90'
                            : 'text-slate-300 hover:text-white hover:bg-white/10'
                        }`}
                        aria-expanded={isDropdownOpen}
                        aria-label={`Menu do pilar ${pillar.name}`}
                      >
                        <PillarIcon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isPillarActive
                              ? 'text-white'
                              : isDropdownOpen
                              ? 'text-indigo-600 dark:text-cyan-300'
                              : isLight
                              ? 'text-slate-500'
                              : 'text-slate-400'
                          }`}
                        />
                        <span>{pillar.name}</span>

                        {isPillarActive && activeTabInfo && (
                          <span className="hidden xl:inline-block text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-white/20 text-white">
                            {activeTabInfo.shortLabel}
                          </span>
                        )}

                        {hasPendingErrors && (
                          <span
                            className="min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold inline-flex items-center justify-center leading-none"
                            title={`${pendingMistakesCount} erros para revisar`}
                          >
                            {pendingMistakesCount}
                          </span>
                        )}

                        <ChevronDown
                          className={`w-3 h-3 transition-transform duration-200 shrink-0 ${
                            isPillarActive ? 'text-white/85' : isLight ? 'text-slate-400' : 'text-slate-500'
                          } ${isDropdownOpen ? 'rotate-180' : ''}`}
                        />
                      </button>

                      <div
                        className={`absolute left-0 top-full pt-2 z-50 transition-all duration-200 ease-out origin-top ${
                          isDropdownOpen
                            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto visible'
                            : 'opacity-0 -translate-y-1.5 scale-[0.98] pointer-events-none invisible'
                        }`}
                        aria-hidden={!isDropdownOpen}
                        onMouseEnter={() => openPillarWithIntent(pillar.key)}
                        onMouseLeave={scheduleClosePillar}
                      >
                        <div
                          className={`w-80 rounded-2xl border p-2.5 z-50 ${
                            isLight
                              ? 'bg-white/98 backdrop-blur-xl border-slate-200/90 text-slate-900 shadow-xl shadow-slate-300/60'
                              : 'bg-[#0c1322]/98 backdrop-blur-xl border-slate-700/90 text-white shadow-2xl shadow-black/90'
                          }`}
                        >
                            <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-white/10 mb-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-extrabold text-indigo-600 dark:text-cyan-400 uppercase tracking-wider">
                                  {pillar.name}
                                </span>
                                <span className="text-[10px] text-slate-400 font-semibold">
                                  {pillar.items.length} abas
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {pillar.tagline}
                              </p>
                            </div>

                            <div className="space-y-0.5">
                              {pillar.items.map((subItem) => {
                                const SubIcon = subItem.icon;
                                const isItemActive = activeTab === subItem.id;
                                return (
                                  <button
                                    key={subItem.id}
                                    type="button"
                                    onClick={() => {
                                      setOpenPillar(null);
                                      handleTabClick(subItem.id);
                                    }}
                                    className={`w-full flex items-start gap-2.5 p-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                                      isItemActive
                                        ? isLight
                                          ? 'bg-indigo-50/90 text-indigo-950 ring-1 ring-indigo-200'
                                          : 'bg-indigo-500/20 text-white ring-1 ring-indigo-400/40'
                                        : isLight
                                        ? 'hover:bg-slate-50 text-slate-800'
                                        : 'hover:bg-white/5 text-slate-200'
                                    }`}
                                  >
                                    <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${isItemActive ? 'bg-indigo-600 text-white' : isLight ? 'bg-slate-100 text-slate-600' : 'bg-white/10 text-slate-300'}`}>
                                      <SubIcon className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between gap-1.5">
                                        <span className="text-xs font-bold truncate">{subItem.label}</span>
                                        <div className="flex items-center gap-1 shrink-0">
                                          {subItem.badge && (
                                            <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-full bg-rose-500 text-white">
                                              {subItem.badge}
                                            </span>
                                          )}
                                          {isItemActive && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />}
                                        </div>
                                      </div>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 leading-snug mt-0.5">
                                        {subItem.desc}
                                      </p>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                  );
                })}

                <div className="w-px h-4 bg-slate-200 dark:bg-white/10 mx-1" />

                <button
                  type="button"
                  onClick={() => setIsMegaMenuOpen(true)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    isLight
                      ? 'text-slate-500 hover:text-slate-900 hover:bg-white/90'
                      : 'text-slate-400 hover:text-white hover:bg-white/10'
                  }`}
                  title="Buscar qualquer aba ou ferramenta (Ctrl + K)"
                  aria-label="Buscar aba ou ferramenta"
                >
                  <Search className="w-3.5 h-3.5 shrink-0" />
                </button>
              </nav>
            </div>

            {/* Lado Direito: Cápsula Unificada de Utilitários + Conta + CTA */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div
                className={`flex items-center gap-0.5 p-1 rounded-full border ${
                  isLight
                    ? 'bg-slate-100/90 border-slate-200/90'
                    : 'bg-slate-900/85 border-white/10'
                }`}
              >
                {onOpenCopilot && (
                  <button
                    type="button"
                    onClick={onOpenCopilot}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      isLight
                        ? 'text-indigo-700 hover:bg-white hover:shadow-2xs'
                        : 'text-cyan-300 hover:bg-white/10'
                    }`}
                    title="Abrir Tutor IA / Copiloto para tirar dúvidas de qualquer matéria"
                    aria-label="Abrir Tutor IA"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden xl:inline whitespace-nowrap">Tutor IA</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-focus-selector'))}
                  className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isLight
                      ? 'text-slate-600 hover:text-slate-950 hover:bg-white hover:shadow-2xs'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                  title="Escolher suas matérias em foco e ativar Modo Foco"
                  aria-label="Escolher Meus Focos de Estudo"
                >
                  <Crosshair className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span className="hidden 2xl:inline">Focos</span>
                </button>

                <div
                  className={`hidden sm:flex lg:hidden xl:flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold select-none ${
                    streakDays > 0
                      ? isLight
                        ? 'text-amber-700 bg-amber-100/70'
                        : 'text-amber-300 bg-amber-500/15'
                      : isLight
                      ? 'text-slate-400'
                      : 'text-slate-500'
                  }`}
                  title={`Sequência de dias consecutivos de estudo: ${streakDays} dia(s)`}
                  aria-label={`Sequência de estudo: ${streakDays} dias`}
                >
                  <Flame className={`w-3.5 h-3.5 shrink-0 ${streakDays > 0 ? 'text-amber-500 fill-amber-500/30' : 'text-slate-400'}`} />
                  <span className="whitespace-nowrap">{streakDays}d</span>
                </div>

                {onToggleTheme && (
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                      isLight
                        ? 'text-slate-600 hover:text-slate-950 hover:bg-white hover:shadow-2xs'
                        : 'text-amber-300 hover:bg-white/10'
                    }`}
                    title={isLight ? 'Alternar para Modo Escuro' : 'Alternar para Modo Claro'}
                    aria-label="Alternar tema de cores"
                  >
                    {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>

              {/* Controle Unificado de Conta & Login (Sem duplicar [Entrar] + [Futuro Servidor] lado a lado) */}
              <div className="relative" ref={userMenuRef}>
                <div
                  className={`flex items-center rounded-full border p-0.5 transition-all ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-2xs'
                      : 'bg-slate-900/85 border-white/10'
                  }`}
                >
                  {!isGoogleConnected && (!user || user.id === 'usr_default_demo') && (
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenAuth) onOpenAuth();
                        else window.dispatchEvent(new CustomEvent('open-auth-modal'));
                      }}
                      className={`hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        isLight
                          ? 'text-indigo-700 hover:bg-indigo-50'
                          : 'text-indigo-300 hover:bg-white/10'
                      }`}
                      title="Entrar na sua conta ou cadastrar-se"
                    >
                      Entrar
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className={`flex items-center gap-1.5 px-1.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      isLight ? 'hover:bg-slate-100 text-slate-900' : 'hover:bg-white/10 text-white'
                    }`}
                    title={`Conta e Guardião (${studentProfile?.warName || studentProfile?.name || 'Estudante'})`}
                    aria-label="Abrir menu da conta e configurações"
                    aria-expanded={isUserMenuOpen}
                  >
                    <img
                      src={currentGuardian.avatar3dUrl}
                      alt={currentGuardian.name}
                      className="w-6 h-6 rounded-full object-cover border border-indigo-500/40 shrink-0"
                    />
                    {(isGoogleConnected || (user && user.id !== 'usr_default_demo')) && (
                      <span className="hidden 2xl:inline text-xs font-bold truncate max-w-[96px]">
                        {studentProfile?.warName || studentProfile?.name || user?.name || 'Minha Conta'}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 mr-0.5 ${
                        isUserMenuOpen ? 'rotate-180 text-indigo-600 dark:text-cyan-400' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Dropdown Menu da Conta */}
                {isUserMenuOpen && (
                  <div className={`absolute right-0 top-full mt-2 w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl border shadow-2xl p-2.5 z-50 animate-fadeIn ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-900 shadow-2xl shadow-slate-300/70'
                      : 'bg-[#0b1329] border-slate-700/80 text-white shadow-2xl shadow-black/95'
                  }`}>
                    {/* User Header */}
                    <div className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 mb-2">
                      <div className="text-sm font-black text-slate-900 dark:text-white truncate">
                        {studentProfile?.warName || studentProfile?.name || 'Futuro Servidor'}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate mt-0.5">
                        {user?.email || 'Não conectado'}
                      </div>
                      <div className={`mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-black border ${planMeta.badgeClass}`}>
                        <span>{planMeta.fullLabel}</span>
                      </div>
                    </div>

                    {/* Destaque Login se não conectado */}
                    {!isGoogleConnected && (
                      <div className="mb-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            if (onOpenAuth) onOpenAuth();
                            else window.dispatchEvent(new CustomEvent('open-auth-modal'));
                          }}
                          className="w-full flex items-center justify-center gap-2.5 py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/90 border-2 border-blue-500/40 dark:border-blue-400/50 text-slate-800 dark:text-white shadow-xs hover:border-blue-600"
                        >
                          <GoogleIcon className="w-4 h-4 shrink-0" />
                          <span className="text-slate-800 dark:text-white font-black">Entrar / Criar Conta</span>
                        </button>
                      </div>
                    )}

                    {/* Navigation Actions */}
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          window.dispatchEvent(new CustomEvent('open-focus-selector'));
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          isLight ? 'bg-rose-50/70 hover:bg-rose-100 text-rose-800' : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        <Crosshair className="w-4 h-4 text-rose-500 shrink-0" />
                        <span>Escolher Meus Focos & Modo Foco</span>
                      </button>

                      {onOpenProfile && (
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            onOpenProfile();
                          }}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-slate-100'
                          }`}
                        >
                          <img
                            src={currentGuardian.avatar3dUrl}
                            alt={currentGuardian.name}
                            className="w-5 h-5 rounded-full object-cover border border-indigo-500/40 shrink-0"
                          />
                          <span>Meu Perfil de Estudos</span>
                        </button>
                      )}

                      {onOpenReferral && (
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            onOpenReferral();
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isLight ? 'hover:bg-emerald-50 text-slate-800 hover:text-emerald-900' : 'hover:bg-emerald-500/10 text-slate-100 hover:text-emerald-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Gift className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>Indicar Colega</span>
                          </div>
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
                            +7d PRO
                          </span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setActiveTab('settings');
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-slate-200'
                        }`}
                      >
                        <Settings className="w-4 h-4 text-slate-400" />
                        <span>Configurações</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setActiveTab('subscription');
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-slate-200'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 text-slate-400" />
                        <span>Minha Assinatura</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setActiveTab('help');
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-slate-200'
                        }`}
                      >
                        <HelpCircle className="w-4 h-4 text-slate-400" />
                        <span>Suporte & Central de Chamados</span>
                      </button>

                      {isServerVerifiedAdmin && (
                        <>
                          <a
                            href="/admin"
                            onClick={() => setIsUserMenuOpen(false)}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                              isLight
                                ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                : 'bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25'
                            }`}
                          >
                            <ShieldCheck className="w-4 h-4 shrink-0" />
                            <span>Painel Admin & Segurança (/admin)</span>
                          </a>
                          {onOpenAdminIngest && (
                            <button
                              type="button"
                              onClick={() => {
                                setIsUserMenuOpen(false);
                                onOpenAdminIngest();
                              }}
                              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-slate-200'
                              }`}
                            >
                              <Zap className="w-4 h-4 text-indigo-500 shrink-0" />
                              <span>Ingestão de Provas (Admin)</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    {/* Sair / Logout */}
                    {user && (
                      <div className="pt-1 mt-1 border-t border-slate-100 dark:border-white/5">
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            void performFullSignOut();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                        >
                          <X className="w-4 h-4" />
                          <span>Desconectar Conta</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Botão de Assinatura (Único CTA de Alto Destaque Quente) */}
              {plan === 'aspirante' ? (
                <button
                  type="button"
                  onClick={onOpenPricing}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-[11px] sm:text-xs font-black tracking-tight transition-all shadow-sm shadow-orange-500/25 whitespace-nowrap shrink-0 cursor-pointer"
                  title="Conhecer Planos e Preços"
                  aria-label="Conhecer Planos e Assinar Pro"
                >
                  <Crown className="w-3.5 h-3.5 fill-slate-950 shrink-0" />
                  <span className="hidden sm:inline">Assinar Pro</span>
                  <span className="inline sm:hidden">Pro</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenPricing}
                  className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] sm:text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${planMeta.badgeClass}`}
                  aria-label={`Plano ativo: ${planMeta.shortLabel}`}
                >
                  <PlanIcon plan={plan} size="xs" variant="badge" decorative className="!w-5 !h-5 !rounded-full" />
                  <span>{planMeta.shortLabel}</span>
                </button>
              )}

            </div>

          </div>

          {/* Sub-Barra Contextual de Abas Irmãs em 1 Clique (Exibida no Desktop quando dentro de um Pilar) */}
          {currentPillar && activeTab !== 'landing' && (
            <div
              className={`hidden lg:flex items-center justify-between gap-3 py-1.5 border-t text-xs ${
                isLight ? 'border-slate-100' : 'border-white/5'
              }`}
            >
              <div className="flex items-center gap-1 overflow-x-auto">
                <span
                  className={`text-[10px] font-extrabold uppercase tracking-wider pr-2 ${
                    isLight ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  {currentPillar.name}:
                </span>
                {currentPillar.items.map((item) => {
                  const ItemIcon = item.icon;
                  const isCurrent = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTabClick(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        isCurrent
                          ? isLight
                            ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
                            : 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/35'
                          : isLight
                          ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <ItemIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsMegaMenuOpen(true)}
                className={`inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer shrink-0 ${
                  isLight ? 'text-slate-400 hover:text-indigo-600' : 'text-slate-500 hover:text-cyan-400'
                }`}
              >
                <Search className="w-3 h-3" />
                <span>Todas as abas (Ctrl+K)</span>
              </button>
            </div>
          )}

          {/* Barra Unificada Mobile & Tablet dos 4 Pilares (Única navegação abaixo de lg:, 100% encaixada) */}
          <div
            ref={mobilePillarMenuRef}
            className={`lg:hidden w-full border-t py-1.5 ${isLight ? 'border-slate-200/80 bg-slate-50/70' : 'border-white/10 bg-slate-900/50'}`}
          >
            <div className="grid grid-cols-4 gap-1 w-full">
              {PILLARS_CONFIG.map((pillar) => {
                const PillarIcon = pillar.icon;
                const isActivePillar = pillar.items.some((item) => item.id === activeTab);
                const isOpen = openPillar === pillar.key;
                return (
                  <button
                    key={pillar.key}
                    type="button"
                    onClick={() => setOpenPillar(isOpen ? null : pillar.key)}
                    aria-expanded={isOpen}
                    className={`w-full inline-flex items-center justify-center gap-0.5 sm:gap-1 px-1 py-1.5 min-h-[40px] rounded-xl text-[10px] sm:text-[11px] font-black tracking-tight transition-all whitespace-nowrap cursor-pointer ${
                      isActivePillar || isOpen
                        ? 'bg-blue-600 text-white shadow-xs'
                        : isLight
                        ? 'bg-white text-slate-700 border border-slate-200'
                        : 'bg-white/5 text-slate-200 border border-white/10'
                    }`}
                  >
                    <PillarIcon className="w-3 h-3 shrink-0" />
                    <span className="truncate">{pillar.name}</span>
                    <ChevronDown className={`w-2.5 h-2.5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                );
              })}
            </div>

            {/* Submenu Expansível do Pilar Selecionado no Mobile (Idêntico ao Web) */}
            {openPillar && (() => {
              const activeGroup = PILLARS_CONFIG.find((p) => p.key === openPillar);
              if (!activeGroup) return null;
              return (
                <div className={`mt-2 p-2 rounded-2xl border shadow-xl grid grid-cols-1 gap-1 animate-fadeIn ${
                  isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-[#0b1329] border-slate-700 text-white'
                }`}>
                  {activeGroup.items.map((subItem) => {
                    const SubIcon = subItem.icon;
                    const isItemActive = activeTab === subItem.id;
                    return (
                      <button
                        key={subItem.id}
                        type="button"
                        onClick={() => {
                          setOpenPillar(null);
                          handleTabClick(subItem.id);
                        }}
                        className={`w-full min-h-[44px] flex items-center gap-2.5 p-2 rounded-xl text-left transition-all cursor-pointer ${
                          isItemActive
                            ? isLight
                              ? 'bg-blue-50 text-blue-900 border border-blue-300 font-black'
                              : 'bg-blue-600/30 text-white border border-blue-400 font-black'
                            : isLight
                            ? 'hover:bg-slate-100 text-slate-800'
                            : 'hover:bg-white/10 text-slate-200'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg shrink-0 ${
                          isItemActive ? 'bg-blue-600 text-white' : isLight ? 'bg-slate-100 text-slate-700' : 'bg-white/10 text-slate-300'
                        }`}>
                          <SubIcon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs font-extrabold block truncate">{subItem.label}</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">{subItem.desc}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })()}
          </div>

        </div>
      </header>

      <QuickSearchModal
        isOpen={isMegaMenuOpen}
        isLight={isLight}
        activeTab={activeTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        tabs={navTabs}
        onSelectTab={(id) => handleTabClick(id)}
        onClose={() => setIsMegaMenuOpen(false)}
      />
    </>
  );
};
