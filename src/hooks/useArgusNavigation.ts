'use client';

import { useState, useEffect, useCallback } from 'react';
import { analytics } from '@/lib/analytics';

const PAGE_TITLES: Record<string, string> = {
  landing: 'Argus — Preparação Inteligente para Concursos Públicos e OAB',
  dashboard: 'Meu Desempenho e Evolução | Argus',
  progressao: 'Progressão dos Guardiões (Créditos de Precisão) | Argus',
  simulator: 'Simulador de Questões Comentadas | Argus',
  flashcards: 'Cartões de Memorização e Revisão | Argus',
  mistakes: 'Caderno de Erros e Modo Revanche | Argus',
  vademecum: 'Leis e Artigos Mais Cobrados | Argus',
  questions: 'Banco de Questões Comentadas por Banca | Argus',
  edital: 'Meu Edital Organizado por Importância | Argus',
  cycle: 'Plano de Estudos Diário | Argus',
  discursivas: 'Treino de Redação e Peças da OAB | Argus',
  'oral-exam': 'Simulador de Prova Oral | Argus',
  summaries: 'Resumos Direto ao Ponto | Argus',
  resumos: 'Resumos Direto ao Ponto | Argus',
  psychometrics: 'Padrões de Pegadinhas da Banca | Argus',
  radar: 'Concursos Abertos e Previstos 2026 | Argus',
  'pricing-plans': 'Planos e Preços | Argus',
  settings: 'Configurações da Conta | Argus',
  checkout: 'Pagamento Seguro | Argus',
  'welcome-success': 'Acesso Liberado | Argus',
  subscription: 'Minha Assinatura | Argus',
  help: 'Ajuda e Suporte | Argus',
};

function syncTabUrl(tab: string, replace = false) {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (!tab || tab === 'landing') {
      url.searchParams.delete('tab');
    } else {
      url.searchParams.set('tab', tab);
    }
    const nextHref = `${url.pathname}${url.search}${url.hash}`;
    const currentHref = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextHref !== currentHref) {
      if (replace) {
        window.history.replaceState({ argusTab: tab }, '', nextHref);
      } else {
        window.history.pushState({ argusTab: tab }, '', nextHref);
      }
    }
  } catch {}
}

export function useArgusNavigation(initialTab = 'landing') {
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [tabHistory, setTabHistory] = useState<string[]>([]);

  const handleNavigateWithHistory = useCallback(
    (nextTab: string) => {
      if (nextTab !== activeTab) {
        setTabHistory((prev) => [...prev.slice(-15), activeTab]);
        setActiveTab(nextTab);
        syncTabUrl(nextTab, false);
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    },
    [activeTab]
  );

  const handleGoBack = useCallback(() => {
    if (tabHistory.length > 0) {
      const prev = tabHistory[tabHistory.length - 1];
      setTabHistory((h) => h.slice(0, -1));
      setActiveTab(prev);
      syncTabUrl(prev, true);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      setActiveTab('landing');
      syncTabUrl('landing', true);
    }
  }, [tabHistory]);

  const handleGoHome = useCallback(() => {
    handleNavigateWithHistory('landing');
  }, [handleNavigateWithHistory]);

  // Suporte ao botão Voltar/Avançar nativo do navegador e celular
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const tabFromUrl = params.get('tab') || 'landing';
        setActiveTab(tabFromUrl);
      } catch {}
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Transição de abas: Rolagem suave automática para o topo e atualização dinâmica do título da página
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.scrollY > 0) {
        requestAnimationFrame(() => {
          window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
        });
      }
      const pageTitle = PAGE_TITLES[activeTab] || 'Argus — Preparação para Concursos e OAB';
      document.title = pageTitle;
      analytics.track('pageview', {
        tab: activeTab,
        title: pageTitle,
      });
    }
  }, [activeTab]);

  // Suavização global de rolagem para âncoras internas (ex: links #pricing)
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest('a[href^="#"]');
      if (target) {
        const hash = target.getAttribute('href');
        if (hash && hash.length > 1) {
          const targetEl = document.querySelector(hash);
          if (targetEl) {
            e.preventDefault();
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            try {
              window.history.pushState(null, '', hash);
            } catch {}
          }
        }
      }
    };
    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, []);

  return {
    activeTab,
    setActiveTab,
    tabHistory,
    setTabHistory,
    handleNavigateWithHistory,
    handleGoBack,
    handleGoHome,
  };
}
