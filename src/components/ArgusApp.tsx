'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Navbar } from '@/components/Navbar';
import { LandingPage } from '@/components/LandingPage';
import {
  ONBOARDING_COMPLETED_KEY,
  ONBOARDING_PROFILE_KEY,
  ONBOARDING_SKIPPED_KEY,
  shouldAutoOpenOnboarding,
} from '@/components/onboarding/onboardingData';
import { getSyncUserId } from '@/lib/authIdentity';
import { TabLoadingSkeleton } from '@/components/TabLoadingSkeleton';
import { useAuthStore } from '@/store/useAuthStore';
import { GlobalExamContextBar } from '@/components/GlobalExamContextBar';
import { InactivityRecoveryBanner } from '@/components/InactivityRecoveryBanner';
import { analytics } from '@/lib/analytics';
import { isFreemiumAllowed } from '@/lib/abTesting';
import { useArgusNavigation } from '@/hooks/useArgusNavigation';
import { useArgusSession } from '@/hooks/useArgusSession';
import { ArgusGlobalModals } from '@/components/ArgusGlobalModals';
import { GuardianTacticalProgression } from '@/components/GuardianTacticalProgression';
import { GuardianThumbDock } from '@/components/GuardianCinematicStage';
import {
  CUSTOM_EXAMS_STORAGE_KEY,
  loadArchivedCustomExams,
  loadArchivedExamIds,
  restoreExamNotice,
  saveArchivedCustomExams,
  saveArchivedExamIds,
  softDeleteExamNotice,
} from '@/components/edital-parser/editalArchive';

// Code Splitting Dinâmico de Abas Pesadas (Performance Otimizada)
const EditalParser = dynamic(
  () => import('@/components/EditalParser').then((m) => m.EditalParser),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const StudyCycleManager = dynamic(
  () => import('@/components/StudyCycleManager').then((m) => m.StudyCycleManager),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const QuizSimulator = dynamic(
  () => import('@/components/QuizSimulator').then((m) => m.QuizSimulator),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const AnalyticsDashboard = dynamic(
  () => import('@/components/AnalyticsDashboard').then((m) => m.AnalyticsDashboard),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const DiscursiveStudio = dynamic(
  () => import('@/components/DiscursiveStudio').then((m) => m.DiscursiveStudio),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const OralExamSimulator = dynamic(
  () => import('@/components/OralExamSimulator').then((m) => m.OralExamSimulator),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const MistakesNotebook = dynamic(
  () => import('@/components/MistakesNotebook').then((m) => m.MistakesNotebook),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const SmartVadeMecum = dynamic(
  () => import('@/components/SmartVadeMecum').then((m) => m.SmartVadeMecum),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const QuestionBank = dynamic(
  () => import('@/components/QuestionBank').then((m) => m.QuestionBank),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const BancaPsychometrics = dynamic(
  () => import('@/components/BancaPsychometrics').then((m) => m.BancaPsychometrics),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const SRSFlashcardPlayer = dynamic(
  () => import('@/components/SRSFlashcardPlayer').then((m) => m.SRSFlashcardPlayer),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const UserSettingsTab = dynamic(
  () => import('@/components/UserSettingsTab').then((m) => m.UserSettingsTab),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const CheckoutCartTab = dynamic(
  () => import('@/components/CheckoutCartTab').then((m) => m.CheckoutCartTab),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const SubscriptionManagementTab = dynamic(
  () => import('@/components/SubscriptionManagementTab').then((m) => m.SubscriptionManagementTab),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const ConcursosRadarTab = dynamic(
  () => import('@/components/ConcursosRadarTab').then((m) => m.ConcursosRadarTab),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const HelpAndAboutTab = dynamic(
  () => import('@/components/HelpAndAboutTab').then((m) => m.HelpAndAboutTab),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const PricingPlansTab = dynamic(
  () => import('@/components/PricingPlansTab').then((m) => m.PricingPlansTab),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const SmartSubjectSummaries = dynamic(
  () => import('@/components/SmartSubjectSummaries').then((m) => m.SmartSubjectSummaries),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);
const PostPaymentWelcomeTab = dynamic(
  () => import('@/components/PostPaymentWelcomeTab').then((m) => m.PostPaymentWelcomeTab),
  { loading: () => <TabLoadingSkeleton />, ssr: false }
);

import { 
  ExamNotice, 
  Question,
  QuestionAttempt, 
  UserMetrics, 
  Flashcard, 
  SubscriptionPlan,
  MistakeEntry,
  StudentProfile,
  ParsedExamQuestion
} from '@/lib/types';
import { GUARDIAN_ANIMALS, DEFAULT_STUDENT_PROFILE } from '@/lib/guardianAnimals';
import { SupabaseService } from '@/lib/supabaseService';
import { isSupabaseConfigured } from '@/lib/supabase';
import { INITIAL_EXAMS, INITIAL_METRICS } from '@/lib/examsCatalog';
import { evaluateAttemptAutomation } from '@/lib/autoCognitivePipeline';

export function ArgusApp() {
  const {
    activeTab,
    setActiveTab,
    setTabHistory,
    handleNavigateWithHistory,
    handleGoBack,
    handleGoHome,
  } = useArgusNavigation('landing');

  const handleOpenPricing = () => {
    setPricingModalInitialTab('plans');
    setIsPricingOpen(true);
  };

  const handleSelectPlanForPaywall = (targetPlan: SubscriptionPlan) => {
    const safePlan: SubscriptionPlan =
      targetPlan === 'aspirante' && !isFreemiumAllowed() ? 'lancamento' : targetPlan;
    setPendingCheckoutPlan(safePlan);
    setPricingModalInitialTab('checkout');
    setIsPricingOpen(true);
  };
  const [exams, setExams] = useState<ExamNotice[]>(INITIAL_EXAMS);
  const [archivedExams, setArchivedExams] = useState<ExamNotice[]>([]);
  const [selectedExam, setSelectedExam] = useState<ExamNotice>(INITIAL_EXAMS[0]);
  const [metrics, setMetrics] = useState<UserMetrics>(INITIAL_METRICS);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [plan, setPlan] = useState<SubscriptionPlan>('aspirante');
  const [pendingCheckoutPlan, setPendingCheckoutPlan] = useState<SubscriptionPlan>('pro');
  const [pricingModalInitialTab, setPricingModalInitialTab] = useState<'plans' | 'checkout'>('plans');
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isAdminIngestOpen, setIsAdminIngestOpen] = useState(false);
  const { isServerVerifiedAdmin } = useArgusSession(setPlan);
  const [isOnboardingTerminalOpen, setIsOnboardingTerminalOpen] = useState(false);
  const [isSeanEllisSurveyOpen, setIsSeanEllisSurveyOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Aba Início: painel "Hoje" para aluno logado (spec: specs/PRD-home-inicio.md)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authName = useAuthStore((s) => s.user?.name);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState(false);
  useEffect(() => {
    setHasHydrated(true);
  }, []);
  useEffect(() => {
    if (isOnboardingTerminalOpen) return;
    try {
      setIsOnboardingCompleted(Boolean(localStorage.getItem(ONBOARDING_COMPLETED_KEY)));
    } catch {}
  }, [isOnboardingTerminalOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Student Profile & Daily AI Quota tracking
  const [studentProfile, setStudentProfile] = useState<StudentProfile>(DEFAULT_STUDENT_PROFILE);
  const [defaultExamId, setDefaultExamId] = useState<string>(INITIAL_EXAMS[0].id);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileModalInitialTab, setProfileModalInitialTab] = useState<'animal' | 'progressao' | 'dados' | 'conta'>('animal');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Retenção & Aquisição Viral (Pilar 1 e Pilar 2)
  const [isFlashChallengeOpen, setIsFlashChallengeOpen] = useState(false);
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);
  const [isInactivityBannerForceOpen, setIsInactivityBannerForceOpen] = useState(false);

  const [dailyAiCount, setDailyAiCount] = useState<number>(0);
  // Navigation Style Mode: 'sidebar' (Opção 1) | 'megamenu' (Opção 2) | 'dock' (Opção 3)
  const [navMode, setNavMode] = useState<'sidebar' | 'megamenu' | 'dock'>('dock');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // O dock flutuante é ocultado quando qualquer overlay/gaveta/modal estiver ativo
  const isAnyOverlayOpen = Boolean(
    isCopilotOpen ||
    isPricingOpen ||
    isAdminIngestOpen ||
    isOnboardingTerminalOpen ||
    isSeanEllisSurveyOpen ||
    isProfileModalOpen ||
    isAuthModalOpen ||
    isFlashChallengeOpen ||
    isReferralModalOpen
  );

  const [isSplashDone, setIsSplashDone] = useState(false);
  const [hasLgpdConsent, setHasLgpdConsent] = useState(false);
  const lazyQuestionsRef = useRef<Question[] | null>(null);

  useEffect(() => {
    try {
      const consent = localStorage.getItem('argus_cookie_consent') || localStorage.getItem('argus_lgpd_consent');
      if (consent) setHasLgpdConsent(true);
    } catch {}
  }, []);

  // Carrega o catálogo pesado de questões em background apenas quando o aluno sai da Landing Page ou abre desafios
  useEffect(() => {
    if ((activeTab !== 'landing' || isFlashChallengeOpen) && !lazyQuestionsRef.current) {
      import('@/lib/questions')
        .then((mod) => {
          lazyQuestionsRef.current = mod.ALL_OFFICIAL_QUESTIONS;
        })
        .catch(() => {});
    }
  }, [activeTab, isFlashChallengeOpen]);

  // Hidratação bidirecional: recupera progresso salvo no Supabase ao detectar sessão autenticada real
  useEffect(() => {
    const syncId = getSyncUserId();
    if (!syncId || syncId === 'user-demo') return;
    let active = true;
    SupabaseService.fetchUserStudyData(syncId).then((remote) => {
      if (!active || !remote) return;
      if (remote.flashcards && remote.flashcards.length > 0) {
        setFlashcards((prev) => {
          const map = new Map<string, Flashcard>();
          [...remote.flashcards!, ...prev].forEach((c) => map.set(c.id, c));
          const merged = Array.from(map.values());
          try {
            localStorage.setItem('argus_flashcards', JSON.stringify(merged));
          } catch {}
          return merged;
        });
      }
      if (typeof remote.streakDays === 'number' && remote.streakDays > 0) {
        setMetrics((prev) => ({
          ...prev,
          streakDays: Math.max(prev.streakDays, remote.streakDays!),
        }));
      }
      if (remote.profilePatch && Object.keys(remote.profilePatch).length > 0) {
        setStudentProfile((prev) => ({ ...prev, ...remote.profilePatch }));
      }
    });
    return () => {
      active = false;
    };
  }, [plan]);

  const checkAndTriggerOnboarding = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    // Só abre automaticamente se solicitado explicitamente via URL (?onboarding=1), nunca atropelando a leitura da Landing Page ou o ?desafio=1
    if (params.get('onboarding') !== '1') return;

    const tabQuery = params.get('tab')?.toLowerCase();
    if (tabQuery && ['progressao', 'guardiao', 'patentes'].includes(tabQuery)) return;

    const isTestEnv = Boolean(
      window.navigator.webdriver ||
      window.location.search.includes('test=1') ||
      (window as any).__E2E__
    );
    if (isTestEnv) return;

    try {
      const shouldOpen = shouldAutoOpenOnboarding({
        completed: Boolean(localStorage.getItem(ONBOARDING_COMPLETED_KEY)),
        hasSavedProfile: Boolean(localStorage.getItem(ONBOARDING_PROFILE_KEY)),
        skippedAt: localStorage.getItem(ONBOARDING_SKIPPED_KEY),
      });
      if (shouldOpen) {
        setIsOnboardingTerminalOpen(true);
      }
    } catch {}
  };

  const handleSplashFinish = () => {
    setIsSplashDone(true);
    const consent = typeof window !== 'undefined'
      ? (localStorage.getItem('argus_cookie_consent') || localStorage.getItem('argus_lgpd_consent'))
      : null;
    if (consent) {
      setHasLgpdConsent(true);
      checkAndTriggerOnboarding();
    }
  };

  const handleLgpdConsentGiven = () => {
    setHasLgpdConsent(true);
    checkAndTriggerOnboarding();
  };

  // Load from LocalStorage if available
  useEffect(() => {
    try {
      // Limpeza automática única de mocks e caches legados (zera métricas, erros, flashcards, progressão e analytics)
      if (!localStorage.getItem('argus_clean_slate_v5')) {
        const keysToReset = [
          'argus_metrics',
          'aprovalens_metrics',
          'argus_mistakes',
          'aprovalens_mistakes',
          'argus_flashcards',
          'argus_achievements',
          'argus_daily_missions',
          'argus_tactical_progression_v1',
          'argus-study-storage',
          'learning_ai_analytics_events',
          'argus_referrals_count',
          'learning_ai_subscription_detail',
          'argus_subscription_detail',
          'argus_ai_feedback_votes',
          'aprovalens_ai_feedback_votes',
          'learning_ai_sean_ellis_survey_completed',
          'learning_ai_sean_ellis_survey_result',
        ];
        keysToReset.forEach((k) => localStorage.removeItem(k));
        localStorage.setItem('argus_clean_slate_v5', 'true');
      }

      // Segurança: nunca confia em argus_plan editável no localStorage para liberar HardPaywallGate.
      // O plano ativo é sincronizado exclusivamente pelo servidor (useArgusSession / Supabase / checkout confirmado).
      localStorage.removeItem('argus_plan');
      localStorage.removeItem('aprovalens_plan');

      const savedMetrics = localStorage.getItem('argus_metrics') || localStorage.getItem('aprovalens_metrics');
      if (savedMetrics) setMetrics(JSON.parse(savedMetrics));

      const savedMistakes = localStorage.getItem('argus_mistakes') || localStorage.getItem('aprovalens_mistakes');
      if (savedMistakes) setMistakes(JSON.parse(savedMistakes));

      const savedFlashcards = localStorage.getItem('argus_flashcards');
      if (savedFlashcards) setFlashcards(JSON.parse(savedFlashcards));

      // Carregar Passaporte Cognitivo do Estudante
      const savedProfile = localStorage.getItem('argus_student_profile') || localStorage.getItem('aprovalens_student_profile');
      if (savedProfile) {
        try {
          setStudentProfile(JSON.parse(savedProfile));
        } catch {}
      }

      // Carregar editais personalizados salvos e arquivados (Soft Delete) pelo estudante
      let combinedExams: ExamNotice[] = INITIAL_EXAMS;
      const savedCustomExams = localStorage.getItem(CUSTOM_EXAMS_STORAGE_KEY) || localStorage.getItem('aprovalens_custom_exams');
      let parsedCustom: ExamNotice[] = [];
      if (savedCustomExams) {
        try {
          const maybeCustom = JSON.parse(savedCustomExams);
          if (Array.isArray(maybeCustom) && maybeCustom.length > 0) {
            parsedCustom = maybeCustom;
            combinedExams = [...parsedCustom, ...INITIAL_EXAMS];
          }
        } catch {}
      }

      const archivedIds = loadArchivedExamIds();
      const archivedCustom = loadArchivedCustomExams();
      if (archivedIds.length > 0 || archivedCustom.length > 0) {
        const archivedIdSet = new Set(archivedIds);
        const filteredActive = combinedExams.filter((e) => !archivedIdSet.has(e.id));
        const safeActive = filteredActive.length > 0 ? filteredActive : [combinedExams[0]];

        const archivedPresets = INITIAL_EXAMS
          .filter((e) => archivedIdSet.has(e.id) && !safeActive.some((a) => a.id === e.id))
          .map((e) => ({ ...e, isDeleted: true }));

        const mergedArchived: ExamNotice[] = [
          ...archivedCustom.filter((c) => !safeActive.some((a) => a.id === c.id)),
          ...archivedPresets.filter((p) => !archivedCustom.some((c) => c.id === p.id)),
        ];

        combinedExams = safeActive;
        setArchivedExams(mergedArchived);
      }

      setExams(combinedExams);
      setSelectedExam(combinedExams[0]);
      setDefaultExamId(combinedExams[0].id);

      // Carregar edital padrão preferido
      const savedDefaultExamId = localStorage.getItem('argus_default_exam_id') || localStorage.getItem('aprovalens_default_exam_id');
      if (savedDefaultExamId) {
        const matched = combinedExams.find(e => e.id === savedDefaultExamId);
        if (matched) {
          setSelectedExam(matched);
          setDefaultExamId(matched.id);
        }
      }

      // Carregar cota de IA diária utilizada hoje
      const todayKey = `argus_ai_count_${new Date().toISOString().split('T')[0]}`;
      const savedCount = localStorage.getItem(todayKey) || localStorage.getItem(`aprovalens_ai_count_${new Date().toISOString().split('T')[0]}`);
      if (savedCount) {
        setDailyAiCount(parseInt(savedCount, 10) || 0);
      }

      // Carregar preferência de tema (Claro / Escuro - Padrão: Claro)
      const rawTheme = localStorage.getItem('argus_theme') || localStorage.getItem('learning_ai_theme');
      const savedTheme: 'dark' | 'light' = rawTheme === 'dark' ? 'dark' : 'light';
      setTheme(savedTheme);
      // Aplica classes de tema: 'dark' para Tailwind dark: + CSS vars, 'light' para CSS vars html.light
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(savedTheme);
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('light', 'dark');
        document.body.classList.add(savedTheme);
      }

      // Carregar preferência de estilo de navegação (Padrão: Dock Flutuante)
      const savedNavMode = (localStorage.getItem('learning_ai_nav_mode') as 'sidebar' | 'megamenu' | 'dock') || 'dock';
      setNavMode(savedNavMode);

      // Captura de parâmetros de URL originados de Landing Pages de SEO (?edital=...&tab=...)
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const editalSlug = params.get('edital');
        const tabParam = params.get('tab');
        const planParam = params.get('plan')?.toLowerCase();
        const isMobileCheckout = params.get('source') === 'mobile' || tabParam === 'checkout';
        const checkoutSuccess = params.get('checkout') === 'success' || params.get('payment') === 'success' || params.get('status') === 'approved';

        if (planParam && ['lancamento', 'pro', 'elite', 'black'].includes(planParam)) {
          setPendingCheckoutPlan(planParam as SubscriptionPlan);
        }
        if (isMobileCheckout) {
          setIsSplashDone(true);
        }

        if (tabParam) {
          const lowerTab = tabParam.toLowerCase();
          const TAB_ALIASES: Record<string, string> = {
            pricing: planParam ? 'checkout' : 'pricing-plans',
            planos: 'pricing-plans',
            oral: 'oral-exam',
            revanche: 'mistakes',
            erros: 'mistakes',
            questoes: 'questions',
            simulador: 'simulator',
            painel: 'dashboard',
            analytics: 'dashboard',
            guardiao: 'progressao',
            patentes: 'progressao',
            ciclo: 'cycle',
          };
          const VALID_TABS = new Set([
            'landing', 'edital', 'cycle', 'simulator', 'flashcards', 'mistakes',
            'vademecum', 'summaries', 'resumos', 'discursivas', 'oral-exam',
            'analytics', 'dashboard', 'progressao', 'questions', 'psychometrics', 'radar',
            'settings', 'checkout', 'welcome-success', 'subscription', 'help',
            'pricing-plans',
          ]);
          const normalized = TAB_ALIASES[lowerTab] || tabParam;
          setActiveTab(VALID_TABS.has(normalized) ? normalized : 'landing');
        } else if (checkoutSuccess) {
          setActiveTab('welcome-success');
        }

        if (editalSlug) {
          const matchingExam = INITIAL_EXAMS.find(e => 
            e.id.toLowerCase().includes(editalSlug.toLowerCase()) || 
            e.title.toLowerCase().includes(editalSlug.toLowerCase())
          );
          if (matchingExam) {
            setSelectedExam(matchingExam);
            showToast(`Edital carregado: ${matchingExam.title}`);
          }
        }

        // Parâmetros de URL para campanhas, retenção e indicação
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('paywall') === 'required') {
          setIsPricingOpen(true);
          showToast('Acesso exclusivo: Escolha seu Passe ou Plano PRO para liberar todas as ferramentas.');
        }

        if (urlParams.get('auth') === 'required') {
          setIsAuthModalOpen(true);
          showToast('Faça login com sua conta autorizada para continuar.');
        }

        if (urlParams.get('ref')) {
          const refCode = urlParams.get('ref');
          localStorage.setItem('argus_referrer_code', refCode || '');
          showToast(`Indicação ativada (${refCode})! Benefício PRO aplicado na sua conta.`);
        }

        if (urlParams.get('desafio') === '1' || urlParams.get('flash') === '1') {
          setIsFlashChallengeOpen(true);
        }

        if (urlParams.get('inactivity') === '1' || urlParams.get('test_inactivity') === '1') {
          setIsInactivityBannerForceOpen(true);
        }
      }

      // Listener para abertura manual da pesquisa de PMF (via Configurações/Ajuda)
      const handleOpenSurvey = () => setIsSeanEllisSurveyOpen(true);
      window.addEventListener('open-pmf-survey', handleOpenSurvey);

      // Listener para abertura do modal de autenticação / login com Google
      const handleOpenAuth = () => setIsAuthModalOpen(true);
      window.addEventListener('open-auth-modal', handleOpenAuth);
      window.addEventListener('argus_open_auth', handleOpenAuth);

      // Listeners de Retenção, Paywall & Viral Loops
      const handleOpenFlash = () => setIsFlashChallengeOpen(true);
      window.addEventListener('open-flash-challenge', handleOpenFlash);

      const handleOpenReferral = () => setIsReferralModalOpen(true);
      window.addEventListener('open-referral-modal', handleOpenReferral);

      const handleOpenPricingEvent = (e: Event) => {
        const detail = (e as CustomEvent<{ plan?: SubscriptionPlan; tab?: 'plans' | 'checkout' }>).detail;
        if (detail?.plan && detail.plan !== 'aspirante') {
          setPendingCheckoutPlan(detail.plan);
        }
        setPricingModalInitialTab(detail?.tab === 'checkout' ? 'checkout' : 'plans');
        setIsPricingOpen(true);
      };
      window.addEventListener('argus-open-pricing', handleOpenPricingEvent);

      const handleOpenOnboardingEvent = () => setIsOnboardingTerminalOpen(true);
      window.addEventListener('argus-open-onboarding', handleOpenOnboardingEvent);

      const handleGoHomeEvent = () => {
        setTabHistory((prev) => [...prev.slice(-15), 'landing']);
        setActiveTab('landing');
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      };
      window.addEventListener('argus-go-home', handleGoHomeEvent);

      const handleAuthPlanSync = (e: Event) => {
        const detail = (e as CustomEvent<{ plan?: SubscriptionPlan }>).detail;
        const nextPlan: SubscriptionPlan =
          detail?.plan && ['aspirante', 'lancamento', 'pro', 'elite', 'black'].includes(detail.plan)
            ? detail.plan
            : 'aspirante';
        setPlan(nextPlan);
      };
      window.addEventListener('argus-auth-plan-sync', handleAuthPlanSync);

      return () => {
        window.removeEventListener('open-pmf-survey', handleOpenSurvey);
        window.removeEventListener('open-auth-modal', handleOpenAuth);
        window.removeEventListener('argus_open_auth', handleOpenAuth);
        window.removeEventListener('open-flash-challenge', handleOpenFlash);
        window.removeEventListener('open-referral-modal', handleOpenReferral);
        window.removeEventListener('argus-open-pricing', handleOpenPricingEvent);
        window.removeEventListener('argus-open-onboarding', handleOpenOnboardingEvent);
        window.removeEventListener('argus-go-home', handleGoHomeEvent);
        window.removeEventListener('argus-auth-plan-sync', handleAuthPlanSync);
      };
    } catch {}
  }, [setActiveTab, setTabHistory]);

  const handleSetNavMode = (mode: 'sidebar' | 'megamenu' | 'dock') => {
    setNavMode(mode);
    try {
      localStorage.setItem('learning_ai_nav_mode', mode);
    } catch {}
    const label = mode === 'sidebar' ? 'Sidebar Lateral (Opção 1)' : mode === 'megamenu' ? 'Mega-Menu Topo (Opção 2)' : 'Dock Flutuante (Opção 3)';
    showToast(`Estilo alterado para: ${label}`);
  };

  const applyThemeClasses = (t: 'dark' | 'light') => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(t);
    document.documentElement.setAttribute('data-theme', t);
    if (document.body) {
      document.body.classList.remove('light', 'dark');
      document.body.classList.add(t);
      document.body.setAttribute('data-theme', t);
    }
  };

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      localStorage.setItem('learning_ai_theme', nextTheme);
      localStorage.setItem('argus_theme', nextTheme);
    } catch {}
    applyThemeClasses(nextTheme);
    showToast(nextTheme === 'light' ? '☀️ Modo Claro ativado!' : '🌙 Modo Escuro ativado!');
  };

  const handleSelectExam = (exam: ExamNotice) => {
    if (plan === 'lancamento') {
      const lockedTitle = typeof window !== 'undefined' ? localStorage.getItem('argus_locked_exam_title') : null;
      const lockedId = typeof window !== 'undefined' ? localStorage.getItem('argus_locked_exam_id') : null;
      if (lockedTitle && exam.title !== lockedTitle && exam.id !== lockedId) {
        showToast(`🔒 Seu Passe de R$ 97 é exclusivo para "${lockedTitle}". Para estudar múltiplos editais, faça upgrade para o Plano PRO, ELITE ou BLACK.`);
        setPendingCheckoutPlan('pro');
        setPricingModalInitialTab('plans');
        setIsPricingOpen(true);
        return;
      }
    }
    setSelectedExam(exam);
    if (exam.banca) {
      setStudentProfile((prev) => {
        const updated: StudentProfile = {
          ...prev,
          targetExamTitle: exam.title,
          targetBanca: exam.banca,
          updatedAt: new Date().toISOString(),
        };
        try {
          localStorage.setItem('argus_student_profile', JSON.stringify(updated));
        } catch {}
        return updated;
      });
    }
    showToast(`Edital selecionado: ${exam.title}`);
  };

  const handleSetDefaultExam = (exam: ExamNotice) => {
    if (plan === 'lancamento') {
      const lockedTitle = typeof window !== 'undefined' ? localStorage.getItem('argus_locked_exam_title') : null;
      const lockedId = typeof window !== 'undefined' ? localStorage.getItem('argus_locked_exam_id') : null;
      if (lockedTitle && exam.title !== lockedTitle && exam.id !== lockedId) {
        showToast(`🔒 Seu Passe de R$ 97 é exclusivo para "${lockedTitle}". Faça upgrade para alterar o edital padrão.`);
        setPendingCheckoutPlan('pro');
        setPricingModalInitialTab('plans');
        setIsPricingOpen(true);
        return;
      }
    }
    setSelectedExam(exam);
    setDefaultExamId(exam.id);
    try {
      localStorage.setItem('argus_default_exam_id', exam.id);
    } catch {}

    const careerDetected = 
      (exam.title + ' ' + exam.role).toLowerCase().includes('polic') || (exam.title + ' ' + exam.role).toLowerCase().includes('prf') || (exam.title + ' ' + exam.role).toLowerCase().includes('pf')
        ? 'policial'
        : (exam.title + ' ' + exam.role).toLowerCase().includes('fiscal') || (exam.title + ' ' + exam.role).toLowerCase().includes('receita')
        ? 'fiscal'
        : (exam.title + ' ' + exam.role).toLowerCase().includes('tribunal') || (exam.title + ' ' + exam.role).toLowerCase().includes('tj') || (exam.title + ' ' + exam.role).toLowerCase().includes('trf')
        ? 'tribunais'
        : (exam.title + ' ' + exam.role).toLowerCase().includes('oab') || (exam.title + ' ' + exam.role).toLowerCase().includes('advoga')
        ? 'juridica'
        : studentProfile.targetCareer;

    setStudentProfile((prev) => {
      const updated: StudentProfile = {
        ...prev,
        targetExamTitle: exam.title,
        targetBanca: exam.banca?.trim() || prev.targetBanca || 'Cebraspe',
        targetCareer: careerDetected,
        updatedAt: new Date().toISOString()
      };

      try {
        localStorage.setItem('argus_student_profile', JSON.stringify(updated));
      } catch {}

      try {
        useAuthStore.getState().updateProfile(updated);
        const authUser = useAuthStore.getState().user;
        if (authUser?.id) {
          SupabaseService.syncStudentProfile(authUser.id, updated);
        }
      } catch {}

      return updated;
    });

    showToast(`⭐ "${exam.title}" definido como seu Edital Padrão! Ciclo de estudos, simulados e banco calibrados.`);
  };

  const handleGenerateCycle = (exam: ExamNotice) => {
    setSelectedExam(exam);
    setActiveTab('cycle');
    showToast(`Ciclo de estudos gerado para ${exam.title}!`);
  };

  const handleAddCustomExam = (newExam: ExamNotice) => {
    setExams((prev) => {
      const updated = [newExam, ...prev.filter(e => e.id !== newExam.id)];
      try {
        const customExams = updated.filter(e => !INITIAL_EXAMS.some(ie => ie.id === e.id));
        localStorage.setItem(CUSTOM_EXAMS_STORAGE_KEY, JSON.stringify(customExams));
      } catch {}
      return updated;
    });
    setArchivedExams((prev) => {
      const nextArchived = prev.filter((e) => e.id !== newExam.id);
      saveArchivedExamIds(nextArchived.map((e) => e.id));
      saveArchivedCustomExams(nextArchived.filter((e) => !INITIAL_EXAMS.some((ie) => ie.id === e.id)));
      return nextArchived;
    });
    setSelectedExam(newExam);
    setDefaultExamId(newExam.id);
    try {
      localStorage.setItem('argus_target_exam', newExam.title);
      localStorage.setItem('argus_locked_exam_title', newExam.title);
      localStorage.setItem('argus_default_exam_id', newExam.id);
    } catch {}
    showToast(`Edital "${newExam.title}" importado e verticalizado com sucesso!`);
  };

  const handleDeleteExam = (examToDelete: ExamNotice) => {
    if (plan === 'lancamento') {
      const lockedTitle = typeof window !== 'undefined' ? localStorage.getItem('argus_locked_exam_title') : null;
      const lockedId = typeof window !== 'undefined' ? localStorage.getItem('argus_locked_exam_id') : null;
      if (
        (lockedId && examToDelete.id === lockedId) ||
        (lockedTitle && examToDelete.title === lockedTitle)
      ) {
        showToast(`🔒 O Passe R$ 97 está vinculado ao edital "${examToDelete.title}". Faça upgrade para gerenciar múltiplos editais.`);
        return;
      }
    }

    const result = softDeleteExamNotice(exams, examToDelete.id, selectedExam.id, defaultExamId);
    if (!result.ok) {
      showToast(result.reason);
      return;
    }

    const nextArchived = [
      result.archivedExam,
      ...archivedExams.filter((e) => e.id !== result.archivedExam.id),
    ];

    setExams(result.remainingExams);
    setArchivedExams(nextArchived);
    setSelectedExam(result.nextSelectedExam);
    setDefaultExamId(result.nextDefaultExamId);

    try {
      const activeCustom = result.remainingExams.filter(
        (e) => !INITIAL_EXAMS.some((ie) => ie.id === e.id)
      );
      localStorage.setItem(CUSTOM_EXAMS_STORAGE_KEY, JSON.stringify(activeCustom));
      saveArchivedExamIds(nextArchived.map((e) => e.id));
      saveArchivedCustomExams(
        nextArchived.filter((e) => !INITIAL_EXAMS.some((ie) => ie.id === e.id))
      );
      localStorage.setItem('argus_default_exam_id', result.nextDefaultExamId);
    } catch {}

    showToast(`Edital "${examToDelete.title}" excluído da sua lista (arquivado com segurança).`);
  };

  const handleRestoreExam = (examToRestore: ExamNotice) => {
    const { restoredExam, nextActiveExams, nextArchivedExams } = restoreExamNotice(
      exams,
      archivedExams,
      examToRestore.id
    );
    if (!restoredExam) return;

    setExams(nextActiveExams);
    setArchivedExams(nextArchivedExams);
    setSelectedExam(restoredExam);

    try {
      const activeCustom = nextActiveExams.filter(
        (e) => !INITIAL_EXAMS.some((ie) => ie.id === e.id)
      );
      localStorage.setItem(CUSTOM_EXAMS_STORAGE_KEY, JSON.stringify(activeCustom));
      saveArchivedExamIds(nextArchivedExams.map((e) => e.id));
      saveArchivedCustomExams(
        nextArchivedExams.filter((e) => !INITIAL_EXAMS.some((ie) => ie.id === e.id))
      );
    } catch {}

    showToast(`Edital "${restoredExam.title}" restaurado para sua lista!`);
  };

  const handleAddFlashcard = (newFlashcard: Flashcard) => {
    const syncId = getSyncUserId() || 'user-demo';
    setFlashcards((prev) => {
      const updated = [newFlashcard, ...prev];
      try { localStorage.setItem('argus_flashcards', JSON.stringify(updated)); } catch {}
      SupabaseService.syncFlashcards(syncId, updated);
      return updated;
    });
    showToast('Flashcard salvo no Deck de Repetição Espaçada!');
  };

  const handleAddFlashcardsBatch = (newCards: Flashcard[]) => {
    const syncId = getSyncUserId() || 'user-demo';
    setFlashcards((prev) => {
      const updated = [...newCards, ...prev];
      try { localStorage.setItem('argus_flashcards', JSON.stringify(updated)); } catch {}
      SupabaseService.syncFlashcards(syncId, updated);
      return updated;
    });
    showToast(`${newCards.length} flashcards adicionados ao Deck de Repetição Espaçada!`);
  };

  const handleUpdateMistakeNote = (mistakeId: string, note: string) => {
    const syncId = getSyncUserId() || 'user-demo';
    setMistakes((prev) => {
      const updated = prev.map((m) => (m.id === mistakeId ? { ...m, userPersonalNote: note } : m));
      try {
        localStorage.setItem('argus_mistakes', JSON.stringify(updated));
      } catch {}
      SupabaseService.syncMistakes(syncId, updated);
      return updated;
    });
    showToast('Anotação pessoal salva no Caderno de Erros!');
  };

  const handleResolveMistakeInRevanche = (mistakeId: string, isCorrect: boolean) => {
    const syncId = getSyncUserId() || 'user-demo';
    setMistakes((prev) => {
      const updated = prev.map((m) => {
        if (m.id !== mistakeId) return m;
        return {
          ...m,
          isOvercome: isCorrect ? true : m.isOvercome,
          overcomeAt: isCorrect ? new Date().toISOString() : m.overcomeAt,
          revancheAttemptsCount: m.revancheAttemptsCount + 1
        };
      });
      try {
        localStorage.setItem('argus_mistakes', JSON.stringify(updated));
      } catch {}
      SupabaseService.syncMistakes(syncId, updated);
      return updated;
    });
    if (isCorrect) {
      showToast('🎉 Erro superado com sucesso no Modo Revanche!');
    }
  };

  const handleSaveProfile = (updated: StudentProfile) => {
    setStudentProfile(updated);
    try {
      localStorage.setItem('argus_student_profile', JSON.stringify(updated));
    } catch {}
    const passportSyncId = getSyncUserId();
    if (passportSyncId) SupabaseService.syncStudentProfile(passportSyncId, updated);
    showToast(`Passaporte Cognitivo atualizado: Guardião ${GUARDIAN_ANIMALS.find(a => a.id === updated.guardianAnimalId)?.name}!`);
  };

  const handleRecordAttempt = (attempt: QuestionAttempt) => {
    const syncId = getSyncUserId() || 'user-demo';
    SupabaseService.recordAttempt(syncId, attempt);

    // Track daily AI request count
    const todayKey = `argus_ai_count_${new Date().toISOString().split('T')[0]}`;
    setDailyAiCount((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem(todayKey, String(next));
      } catch {}
      return next;
    });

    const loadedCatalog = lazyQuestionsRef.current || [];
    const resolvedQuestion =
      loadedCatalog.find((q) => q.id === attempt.questionId) || {
        id: attempt.questionId,
        subjectId: 'sub-geral',
        subjectName: 'Conhecimentos Específicos',
        topicId: 'top-geral',
        topicName: attempt.diagnostic?.suggestedReviewTopic || 'Tópico da Questão',
        banca: selectedExam?.banca || 'Cebraspe',
        year: 2026,
        institution: selectedExam?.institution || 'Banca Examinadora',
        statement: attempt.diagnostic?.flashcardFront || 'Questão do Simulado',
        options: [
          { id: attempt.selectedOptionId || 'opt-c', text: 'Opção Marcada', isCorrect: attempt.isCorrect },
          { id: 'opt-e', text: 'Gabarito Oficial', isCorrect: !attempt.isCorrect },
        ],
        explanation: attempt.diagnostic?.feedback || 'Explicação do gabarito.',
        lawArticles: [],
        cognitiveAnalysis: {
          commonTrap: attempt.diagnostic?.actionableAdvice || 'Atenção aos distratores.',
          keyConcept: 'Revisão Necessária',
          bancaTendency: 'Frequente',
        },
      };

    const confidence = attempt.diagnostic?.confidenceLevel || 'media';
    const automated = evaluateAttemptAutomation(
      resolvedQuestion,
      attempt.selectedOptionId,
      confidence
    );

    setMetrics((prev) => {
      const newTotal = prev.totalAnswered + 1;
      const newCorrect = attempt.isCorrect ? prev.totalCorrect + 1 : prev.totalCorrect;
      const newAccuracy = Math.round((newCorrect / newTotal) * 1000) / 10;

      const newDistribution = { ...prev.errorDistribution };
      if (!attempt.isCorrect) {
        const errKey = attempt.diagnostic?.errorType || automated.errorType;
        newDistribution[errKey] = (newDistribution[errKey] || 0) + 1;
      }

      const updated = {
        ...prev,
        totalAnswered: newTotal,
        totalCorrect: newCorrect,
        globalAccuracy: newAccuracy,
        probabilityOfPassing: Math.min(96, Math.max(30, Math.round(newAccuracy * 0.95))),
        errorDistribution: newDistribution,
      };

      try {
        localStorage.setItem('argus_metrics', JSON.stringify(updated));
      } catch {}
      SupabaseService.syncMetrics(syncId, updated);

      return updated;
    });

    // Pipeline 100% Automático (Zero Clique Manual):
    // 1) Todo erro vai automaticamente para o Modo Revanche (MistakesNotebook)
    if (automated.autoMistake) {
      const mistakeToInsert = automated.autoMistake;
      setMistakes((prev) => {
        const existing = prev.find((m) => m.question.id === attempt.questionId);
        if (existing) return prev;
        const updated = [mistakeToInsert, ...prev];
        try {
          localStorage.setItem('argus_mistakes', JSON.stringify(updated));
        } catch {}
        SupabaseService.syncMistakes(syncId, updated);
        return updated;
      });
    }

    // 2) Todo erro OU acerto por palpite/chute gera automaticamente o Flashcard SM-2 calibrado
    if (automated.autoFlashcard) {
      const cardToInsert = automated.autoFlashcard;
      setFlashcards((prev) => {
        const existing = prev.find((fc) => fc.errorOriginQuestionId === attempt.questionId);
        if (existing) return prev;
        const updated = [cardToInsert, ...prev];
        try {
          localStorage.setItem('argus_flashcards', JSON.stringify(updated));
        } catch {}
        SupabaseService.syncFlashcards(syncId, updated);
        return updated;
      });
    }

    // Atualiza a taxa de acerto apenas da disciplina/tópico correspondente à questão respondida
    if (selectedExam) {
      const qSubjLower = (resolvedQuestion.subjectName || '').toLowerCase();
      const qTopicLower = (resolvedQuestion.topicName || '').toLowerCase();
      setExams((prevExams) =>
        prevExams.map((exam) => {
          if (exam.id !== selectedExam.id) return exam;
          return {
            ...exam,
            subjects: exam.subjects.map((sub) => {
              const subjectMatches =
                sub.id === resolvedQuestion.subjectId ||
                (qSubjLower.length >= 4 &&
                  (sub.name.toLowerCase().includes(qSubjLower) ||
                    qSubjLower.includes(sub.name.toLowerCase())));
              if (!subjectMatches) return sub;

              const hasSpecificTopicMatch = sub.topics.some(
                (t) =>
                  t.id === resolvedQuestion.topicId ||
                  (qTopicLower.length >= 4 &&
                    (t.name.toLowerCase().includes(qTopicLower) ||
                      qTopicLower.includes(t.name.toLowerCase())))
              );

              return {
                ...sub,
                topics: sub.topics.map((top, idx) => {
                  const topicMatches = hasSpecificTopicMatch
                    ? top.id === resolvedQuestion.topicId ||
                      (qTopicLower.length >= 4 &&
                        (top.name.toLowerCase().includes(qTopicLower) ||
                          qTopicLower.includes(top.name.toLowerCase())))
                    : idx === 0;
                  if (!topicMatches) return top;

                  const isFirstAttempt = top.status === 'Não Estudado' || top.accuracyRate === undefined;
                  const baseRate = top.accuracyRate ?? 0;
                  const nextRate = isFirstAttempt
                    ? attempt.isCorrect
                      ? 100
                      : 0
                    : attempt.isCorrect
                    ? Math.min(100, baseRate + 5)
                    : Math.max(0, baseRate - 8);
                  const nextStatus =
                    nextRate >= 75 ? 'Dominado' : nextRate < 50 ? 'Ponto Cego' : 'Instável';
                  return {
                    ...top,
                    accuracyRate: nextRate,
                    status: nextStatus,
                  };
                }),
              };
            }),
          };
        })
      );
    }
  };

  const handleReviewFlashcard = (flashcardId: string, rating: 'facil' | 'bom' | 'dificil' | 'errei') => {
    const syncId = getSyncUserId() || 'user-demo';
    setFlashcards((prev) => {
      const updated = prev.map((fc) => {
        if (fc.id !== flashcardId) return fc;
        const currentEase = fc.easeFactor || 2.5;
        if (rating === 'errei') {
          return {
            ...fc,
            intervalDays: 1,
            repetitions: 0,
            easeFactor: Math.max(1.3, +(currentEase - 0.2).toFixed(2)),
            nextReviewDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          };
        }
        const quality = rating === 'facil' ? 5 : rating === 'bom' ? 4 : 3;
        const nextReps = fc.repetitions + 1;
        const nextInterval =
          fc.repetitions === 0
            ? 1
            : fc.repetitions === 1
            ? rating === 'dificil' ? 3 : 6
            : Math.max(1, Math.round(fc.intervalDays * currentEase * (rating === 'facil' ? 1.15 : rating === 'dificil' ? 0.8 : 1)));
        const nextEase = Math.max(
          1.3,
          +(currentEase + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2)
        );
        return {
          ...fc,
          intervalDays: nextInterval,
          repetitions: nextReps,
          easeFactor: nextEase,
          nextReviewDate: new Date(Date.now() + nextInterval * 86400000).toISOString().split('T')[0],
        };
      });
      try {
        localStorage.setItem('argus_flashcards', JSON.stringify(updated));
      } catch {}
      SupabaseService.syncFlashcards(syncId, updated);
      return updated;
    });
    showToast(
      rating === 'errei'
        ? 'Cartão reagendado para revisão amanhã para reforçar a memória.'
        : 'Cartão revisado! Próxima data de revisão ajustada.'
    );
  };

  const handleUpgradePlan = (newPlan: SubscriptionPlan, openWelcome: boolean = true) => {
    setPlan(newPlan);
    try {
      localStorage.setItem('argus_plan', newPlan);
      localStorage.setItem('argus_last_order_id', `ARG-${Math.floor(100000 + Math.random() * 900000)}`);
    } catch {}
    if (newPlan === 'lancamento') {
      const savedTarget = typeof window !== 'undefined' ? localStorage.getItem('argus_target_exam') : null;
      const matched = INITIAL_EXAMS.find(e => e.title === savedTarget) || INITIAL_EXAMS[0];
      try {
        localStorage.setItem('argus_locked_exam_id', matched.id);
        localStorage.setItem('argus_locked_exam_title', matched.title);
      } catch {}
      setSelectedExam(matched);
      setDefaultExamId(matched.id);
    }
    if (openWelcome && newPlan !== 'aspirante') {
      setIsPricingOpen(false);
      setActiveTab('welcome-success');
      showToast(`🎉 Matrícula confirmada no plano ${newPlan.toUpperCase()}!`);
    } else {
      showToast(`🎉 Parabéns! Plano ${newPlan.toUpperCase()} ativado com sucesso!`);
    }
  };

  const pendingMistakesCount = mistakes.filter((m) => !m.isOvercome).length;

  return (
    <div className={`min-h-[100dvh] flex flex-col items-center w-full selection:bg-blue-500/25 selection:text-blue-900 dark:selection:bg-blue-500/30 dark:selection:text-blue-100 transition-colors duration-300 relative overflow-x-hidden ${
      theme === 'light' ? 'app-bg-light text-slate-900' : 'app-bg-dark text-slate-100'
    }`}>
      {/* Ambient Background Glow Mesh Layer (Visível em ambos os modos) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden w-full h-full">
        {theme === 'dark' ? (
          <>
            <div className="absolute -top-32 -left-32 w-[min(650px,100vw)] h-[min(650px,100vw)] rounded-full bg-blue-600/18 blur-[140px] animate-pulse-slow" />
            <div className="absolute top-10 -right-32 w-[min(600px,100vw)] h-[min(600px,100vw)] rounded-full bg-cyan-500/12 blur-[150px]" />
            <div className="absolute bottom-10 left-1/3 w-[min(700px,100vw)] h-[min(500px,80vw)] rounded-full bg-emerald-600/10 blur-[160px]" />
            <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:24px_24px]" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(rgba(15,23,42,0.025)_1px,transparent_1px)] [background-size:24px_24px]" />
          </>
        )}
      </div>

      {/* Wrapper Constraint for Ultra-wide screens */}
      <div className="w-full max-w-[1920px] mx-auto flex flex-row flex-1 relative z-10 min-w-0">

        <div className="flex-1 flex flex-col min-w-0 relative">
          {/* Global Navbar com alternância de tema */}
          <div className="relative z-20">
            <Navbar
              activeTab={activeTab}
              setActiveTab={handleNavigateWithHistory}
              streakDays={metrics.streakDays}
              plan={plan}
              onOpenPricing={() => setActiveTab('pricing-plans')}
              selectedExamTitle={selectedExam?.title}
              pendingMistakesCount={pendingMistakesCount}
              onOpenCopilot={() => setIsCopilotOpen(true)}
              isSupabaseConfigured={isSupabaseConfigured()}
              theme={theme}
              onToggleTheme={handleToggleTheme}
              studentProfile={studentProfile}
              onOpenProfile={() => {
                setProfileModalInitialTab('animal');
                setIsProfileModalOpen(true);
              }}
              onOpenAuth={() => setIsAuthModalOpen(true)}
              onOpenSettings={() => setActiveTab('settings')}
              onOpenAdminIngest={() => setIsAdminIngestOpen(true)}
              isServerVerifiedAdmin={isServerVerifiedAdmin}
              onOpenFlashChallenge={() => setIsFlashChallengeOpen(true)}
              onOpenReferral={() => setIsReferralModalOpen(true)}
            />
          </div>

          {/* Global Exam Context Bar - Barra Unificada de Navegação, Histórico & Edital Ativo */}
          <GlobalExamContextBar
            selectedExam={selectedExam}
            studentProfile={studentProfile}
            activeTab={activeTab}
            onNavigateTab={handleNavigateWithHistory}
            onOpenEditalSelector={() => handleNavigateWithHistory('edital')}
            onGoBack={handleGoBack}
            onGoHome={handleGoHome}
            onUpdateProfile={handleSaveProfile}
          />

          {/* Alerta de Resgate por Inatividade - Modo Pílula (Pilar 3: Anti-Churn) - Exibido apenas em abas de estudo para assinantes */}
          {activeTab !== 'landing' && (isFreemiumAllowed() || plan !== 'aspirante') && isSplashDone && hasLgpdConsent && !isOnboardingTerminalOpen && (
            <InactivityRecoveryBanner
              studentName={studentProfile?.warName || studentProfile?.name || 'Guerreiro(a)'}
              streakDays={metrics.streakDays}
              forceShowForTesting={isInactivityBannerForceOpen}
              onStartPillMode={() => {
                handleNavigateWithHistory('flashcards');
                showToast('Modo Pílula ativado! 3 flashcards rápidos hoje para blindar sua ofensiva.');
                setMetrics(prev => ({
                  ...prev,
                  streakDays: Math.max(prev.streakDays, 1),
                  lastStudyDate: new Date().toISOString()
                }));
              }}
            />
          )}

      {/* Main Content Area (sem z-index próprio para não prender overlays fixed como o Modo Foco Zen abaixo da Navbar) */}
      <main className={`flex-1 relative ${activeTab === 'landing' ? 'pb-6 md:pb-0' : 'pb-12 md:pb-16'}`}>
        <div key={activeTab} className="tab-page-wrapper">
          {activeTab === 'landing' && (
          <LandingPage
            onStartEdital={() => {
              analytics.track('cta_clicked', { location: 'landing_hero', cta_label: 'Desarmar Meu Edital' });
              setIsOnboardingTerminalOpen(true);
            }}
            onStartDiscursivas={() => handleNavigateWithHistory('discursivas')}
            onOpenPricing={() => {
              setPricingModalInitialTab('plans');
              setIsPricingOpen(true);
            }}
            onSelectPlan={(p) => handleSelectPlanForPaywall(p)}
            onOpenPsychometrics={() => handleNavigateWithHistory('psychometrics')}
            onNavigateTab={(tab) => handleNavigateWithHistory(tab)}
            onOpenFlashChallenge={() => setIsFlashChallengeOpen(true)}
            homePanel={
              hasHydrated && isAuthenticated
                ? {
                    profile: studentProfile,
                    authName,
                    metrics,
                    flashcards,
                    mistakes,
                    onboardingCompleted: isOnboardingCompleted,
                    exam: selectedExam
                      ? { title: selectedExam.title, banca: selectedExam.banca, daysRemaining: selectedExam.daysRemaining }
                      : null,
                    plan,
                    onNavigateTab: (tab) => handleNavigateWithHistory(tab),
                    onOpenOnboarding: () => setIsOnboardingTerminalOpen(true),
                    onOpenPricing: handleOpenPricing,
                  }
                : null
            }
          />
        )}

        {activeTab === 'edital' && (
          <EditalParser
            exams={exams}
            selectedExam={selectedExam}
            defaultExamId={defaultExamId}
            onSelectExam={handleSelectExam}
            onSetDefaultExam={handleSetDefaultExam}
            onGenerateCycle={handleGenerateCycle}
            onAddCustomExam={handleAddCustomExam}
            onDeleteExam={handleDeleteExam}
            archivedExams={archivedExams}
            onRestoreExam={handleRestoreExam}
            userPlan={plan}
            onOpenPricing={handleOpenPricing}
            onSelectPlan={handleSelectPlanForPaywall}
            onGoHome={handleGoHome}
          />
        )}

        {activeTab === 'cycle' && (
          <StudyCycleManager
            selectedExam={selectedExam}
            onGoToSimulator={() => handleNavigateWithHistory('simulator')}
            studentProfile={studentProfile}
            userPlan={plan}
            onOpenPricing={handleOpenPricing}
            onSelectPlan={handleSelectPlanForPaywall}
            onGoHome={handleGoHome}
          />
        )}

        {activeTab === 'simulator' && (
          <QuizSimulator
            onAddFlashcard={handleAddFlashcard}
            onAddFlashcardsBatch={handleAddFlashcardsBatch}
            onRecordAttempt={handleRecordAttempt}
            metrics={metrics}
            exams={exams}
            selectedExam={selectedExam}
            onSelectExam={handleSelectExam}
            userPlan={plan}
            dailyAiCount={dailyAiCount}
            onOpenPricing={handleOpenPricing}
            onSelectPlan={handleSelectPlanForPaywall}
            onGoHome={handleGoHome}
            studentProfile={studentProfile}
          />
        )}

        {activeTab === 'flashcards' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
            <SRSFlashcardPlayer
              flashcards={flashcards}
              onReviewCard={handleReviewFlashcard}
              onAddNewCard={handleAddFlashcard}
              userPlan={plan}
              onOpenPricing={handleOpenPricing}
              onSelectPlan={handleSelectPlanForPaywall}
              onGoHome={handleGoHome}
            />
          </div>
        )}

        {activeTab === 'mistakes' && (
          <MistakesNotebook
            mistakes={mistakes}
            onUpdateMistakeNote={handleUpdateMistakeNote}
            onResolveMistakeInRevanche={handleResolveMistakeInRevanche}
            onGoToSimulator={() => handleNavigateWithHistory('simulator')}
            selectedExam={selectedExam}
            onGoToVadeMecum={(query) => {
              handleNavigateWithHistory('vademecum');
              if (query) showToast(`Buscando no Vade Mecum: ${query}`);
            }}
            onGoToEdital={() => handleNavigateWithHistory('edital')}
            userPlan={plan}
            onOpenPricing={handleOpenPricing}
            onSelectPlan={handleSelectPlanForPaywall}
            onGoHome={handleGoHome}
          />
        )}

        {activeTab === 'vademecum' && (
          <SmartVadeMecum
            selectedExam={selectedExam}
            studentProfile={studentProfile}
            mistakes={mistakes}
            onGoToSimulator={() => handleNavigateWithHistory('simulator')}
            onGoToQuestion={(qid) => {
              handleNavigateWithHistory('simulator');
              showToast(`Carregando questão de prova vinculada: ${qid}`);
            }}
            userPlan={plan}
            onOpenPricing={handleOpenPricing}
            onSelectPlan={handleSelectPlanForPaywall}
            onGoHome={handleGoHome}
          />
        )}

        {(activeTab === 'summaries' || activeTab === 'resumos') && (
          <SmartSubjectSummaries
            selectedExam={selectedExam}
            studentProfile={studentProfile}
            onAddFlashcard={handleAddFlashcard}
            onGoToVadeMecum={(query) => {
              handleNavigateWithHistory('vademecum');
              if (query) showToast(`Buscando no Vade Mecum: ${query}`);
            }}
            onGoToSimulator={(subj) => {
              handleNavigateWithHistory('simulator');
              if (subj) showToast(`Iniciando bateria de questões: ${subj}`);
            }}
            userPlan={plan}
            onOpenPricing={handleOpenPricing}
            onSelectPlan={handleSelectPlanForPaywall}
            onGoHome={handleGoHome}
            showToast={showToast}
          />
        )}

        {activeTab === 'discursivas' && (
          <DiscursiveStudio
            selectedExam={selectedExam}
            studentProfile={studentProfile}
            userPlan={plan}
            onOpenPricing={handleOpenPricing}
            onSelectPlan={handleSelectPlanForPaywall}
            onGoHome={handleGoHome}
            onRecordSubmission={(sub) => {
              showToast(`Redação avaliada! Nota: ${sub.evaluation.finalScore.toFixed(1)} pts`);
            }}
          />
        )}

        {activeTab === 'oral-exam' && (
          <OralExamSimulator
            selectedExam={selectedExam}
            studentProfile={studentProfile}
            userPlan={plan}
            onOpenPricing={handleOpenPricing}
            onSelectPlan={handleSelectPlanForPaywall}
            onGoHome={handleGoHome}
            showToast={showToast}
          />
        )}

        {(activeTab === 'analytics' || activeTab === 'dashboard') && (
          <AnalyticsDashboard
            metrics={metrics}
            selectedExam={selectedExam}
            flashcards={flashcards}
            mistakes={mistakes}
            studentProfile={studentProfile}
            onUpdateProfile={handleSaveProfile}
            userPlan={plan}
            onOpenPricing={handleOpenPricing}
            onSelectPlan={handleSelectPlanForPaywall}
            onGoHome={handleGoHome}
            onReviewFlashcard={handleReviewFlashcard}
            onAddNewFlashcard={handleAddFlashcard}
            onGoToSimulator={(subj) => {
              handleNavigateWithHistory('simulator');
              if (subj) showToast(`Atacando vulnerabilidade na Arena: ${subj}`);
            }}
            onNavigateTab={(tab) => handleNavigateWithHistory(tab)}
          />
        )}

        {activeTab === 'progressao' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
            <div className="rounded-3xl bg-[#080C14] border border-white/15 p-4 sm:p-5 text-white space-y-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    Passaporte Cognitivo • 7 Guardiões
                  </span>
                  <h2 className="text-base sm:text-lg font-black text-white">
                    Progressão Tática dos Guardiões (Créditos de Precisão — CP)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigateWithHistory('simulator')}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black transition-all cursor-pointer"
                >
                  Ganhar +CP no Simulador
                </button>
              </div>
              <GuardianThumbDock
                selectedId={studentProfile.guardianAnimalId}
                recommendedId={studentProfile.guardianAnimalId}
                onSelect={(id) => handleSaveProfile({ ...studentProfile, guardianAnimalId: id })}
              />
            </div>
            <GuardianTacticalProgression
              metrics={metrics}
              mistakes={mistakes}
              flashcards={flashcards}
              studentProfile={studentProfile}
              onNavigateTab={handleNavigateWithHistory}
            />
          </div>
        )}

        {activeTab === 'questions' && (
          <QuestionBank
            onAddFlashcard={handleAddFlashcard}
            onRecordAttempt={handleRecordAttempt}
            onGoToSimulator={() => handleNavigateWithHistory('simulator')}
            onGoToMistakes={() => handleNavigateWithHistory('mistakes')}
            studentProfile={studentProfile}
            userPlan={plan}
            onOpenPricing={handleOpenPricing}
            onSelectPlan={handleSelectPlanForPaywall}
            onGoHome={handleGoHome}
          />
        )}

          {activeTab === 'psychometrics' && (
            <BancaPsychometrics
              onGoToSimulator={(banca) => {
                handleNavigateWithHistory('simulator');
                if (banca) showToast(`Carregando simulado calibrado para a banca: ${banca}`);
              }}
              userPlan={plan}
              onOpenPricing={handleOpenPricing}
              onSelectPlan={handleSelectPlanForPaywall}
              onGoHome={handleGoHome}
            />
          )}

          {activeTab === 'radar' && (
            <ConcursosRadarTab
              selectedExam={selectedExam}
              onSetDefaultExam={handleSetDefaultExam}
              exams={exams}
              currentPlan={plan}
              onOpenPricing={() => handleNavigateWithHistory('pricing-plans')}
              onSelectExamNotice={(noticeId) => {
                const matched = exams.find((e) => e.id === noticeId);
                if (matched) {
                  handleSetDefaultExam(matched);
                  handleNavigateWithHistory('edital');
                } else {
                  handleNavigateWithHistory('edital');
                }
              }}
              onGoToDiscursivas={() => handleNavigateWithHistory('discursivas')}
              showToast={showToast}
            />
          )}

          {activeTab === 'settings' && (
            <UserSettingsTab
              studentProfile={studentProfile}
              onSaveProfile={handleSaveProfile}
              currentPlan={plan}
              onOpenPricing={() => handleNavigateWithHistory('pricing-plans')}
              onOpenCheckout={(p) => {
                setPendingCheckoutPlan(p);
                handleNavigateWithHistory('checkout');
              }}
              onRestartOnboarding={() => setIsOnboardingTerminalOpen(true)}
              showToast={showToast}
            />
          )}

          {activeTab === 'checkout' && (
            <CheckoutCartTab
              initialPlan={pendingCheckoutPlan}
              onPaymentSuccess={(newPlan) => {
                handleUpgradePlan(newPlan, true);
              }}
              onGoBack={() => handleNavigateWithHistory('pricing-plans')}
              showToast={showToast}
            />
          )}

          {activeTab === 'welcome-success' && (
            <PostPaymentWelcomeTab
              plan={plan}
              onNavigateTab={(tab) => handleNavigateWithHistory(tab)}
              showToast={showToast}
            />
          )}

          {activeTab === 'subscription' && (
            <SubscriptionManagementTab
              currentPlan={plan}
              onUpgradePlan={(newPlan) => {
                setPendingCheckoutPlan(newPlan);
                handleNavigateWithHistory('checkout');
              }}
              onOpenPricing={() => handleNavigateWithHistory('pricing-plans')}
              showToast={showToast}
            />
          )}

          {activeTab === 'help' && (
            <HelpAndAboutTab
              showToast={showToast}
            />
          )}

          {(activeTab === 'pricing-plans' || activeTab === 'pricing') && (
            <PricingPlansTab
              currentPlan={plan}
              onSelectPlanForCheckout={(selected) => {
                setPendingCheckoutPlan(selected);
                handleNavigateWithHistory('checkout');
              }}
              showToast={showToast}
            />
          )}
        </div>
      </main>

      <ArgusGlobalModals
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        handleNavigateWithHistory={handleNavigateWithHistory}
        theme={theme}
        plan={plan}
        metrics={metrics}
        selectedExam={selectedExam}
        exams={exams}
        flashcards={flashcards}
        mistakes={mistakes}
        pendingMistakesCount={pendingMistakesCount}
        studentProfile={studentProfile}
        setStudentProfile={setStudentProfile}
        handleSaveProfile={handleSaveProfile}
        handleSetDefaultExam={handleSetDefaultExam}
        handleRecordAttempt={handleRecordAttempt}
        handleOpenPricing={handleOpenPricing}
        handleUpgradePlan={handleUpgradePlan}
        showToast={showToast}
        isCopilotOpen={isCopilotOpen}
        setIsCopilotOpen={setIsCopilotOpen}
        isPricingOpen={isPricingOpen}
        setIsPricingOpen={setIsPricingOpen}
        pendingCheckoutPlan={pendingCheckoutPlan}
        setPendingCheckoutPlan={setPendingCheckoutPlan}
        pricingModalInitialTab={pricingModalInitialTab}
        setPricingModalInitialTab={setPricingModalInitialTab}
        isProfileModalOpen={isProfileModalOpen}
        setIsProfileModalOpen={setIsProfileModalOpen}
        profileModalInitialTab={profileModalInitialTab}
        isAuthModalOpen={isAuthModalOpen}
        setIsAuthModalOpen={setIsAuthModalOpen}
        isAdminIngestOpen={isAdminIngestOpen}
        setIsAdminIngestOpen={setIsAdminIngestOpen}
        isOnboardingTerminalOpen={isOnboardingTerminalOpen}
        setIsOnboardingTerminalOpen={setIsOnboardingTerminalOpen}
        isSeanEllisSurveyOpen={isSeanEllisSurveyOpen}
        setIsSeanEllisSurveyOpen={setIsSeanEllisSurveyOpen}
        isFlashChallengeOpen={isFlashChallengeOpen}
        setIsFlashChallengeOpen={setIsFlashChallengeOpen}
        isReferralModalOpen={isReferralModalOpen}
        setIsReferralModalOpen={setIsReferralModalOpen}
        isSplashDone={isSplashDone}
        handleSplashFinish={handleSplashFinish}
        hasLgpdConsent={hasLgpdConsent}
        handleLgpdConsentGiven={handleLgpdConsentGiven}
      />

        </div>
      </div>
    </div>
  );
}
export default ArgusApp;
