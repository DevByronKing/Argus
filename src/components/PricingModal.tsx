'use client';

import React, { useState, useEffect } from 'react';
import { 
  Crown, 
  CheckCircle2, 
  X, 
  Zap, 
  QrCode, 
  CreditCard, 
  ShieldCheck, 
  Copy, 
  Check,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Lock,
  BadgeCheck,
  Flame,
  Target,
  Tag
} from 'lucide-react';
import { SubscriptionPlan } from '@/lib/types';
import { trackConversion } from '@/components/TrackingScripts';
import { analytics } from '@/lib/analytics';
import { isFreemiumAllowed } from '@/lib/abTesting';
import { useCurrency } from '@/lib/currency';
import { INITIAL_EXAMS } from '@/lib/examsCatalog';
import { AVAILABLE_COUPONS } from '@/lib/concursosData';
import { useAuthStore } from '@/store/useAuthStore';
import { PricingCheckoutView } from './pricing/PricingCheckoutView';
import { PlanIcon } from './pricing/PlanIcon';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: SubscriptionPlan;
  onUpgradePlan: (plan: SubscriptionPlan) => void;
  initialSelectedPlan?: SubscriptionPlan;
  initialTab?: 'plans' | 'checkout';
}

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  currentPlan,
  onUpgradePlan,
  initialSelectedPlan,
  initialTab = 'plans'
}) => {
  const { formatPrice, getPlanPrice } = useCurrency();
  const [activeTab, setActiveTab] = useState<'plans' | 'checkout'>(initialTab);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [selectedPlanToBuy, setSelectedPlanToBuy] = useState<SubscriptionPlan>(initialSelectedPlan || 'pro');
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card'>('pix');
  const [isCopied, setIsCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'pending_payment' | 'confirmed'>('pending_payment');
  const [pixCode, setPixCode] = useState("00020126580014br.gov.bcb.pix0136argus-concursos-pix-key520400005303986540597.005802BR5925ARGUS TECNOLOGIA LTDA6009SAO PAULO62070503***6304E8A9");
  const [qrCodeImg, setQrCodeImg] = useState<string | null>("https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=00020126580014br.gov.bcb.pix0136argus-concursos-pix-key520400005303986540597.005802BR5925ARGUS");
  const [targetExamForLaunch, setTargetExamForLaunch] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('argus_target_exam') || INITIAL_EXAMS[0]?.title || 'INSS 2026 - Técnico do Seguro Social';
    }
    return INITIAL_EXAMS[0]?.title || 'INSS 2026 - Técnico do Seguro Social';
  });

  // Cupom de desconto (não aplicável ao Passe de Lançamento de R$ 97 para evitar abuso de preço)
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPercent: number } | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);

  // Campos de identificação fiscal e anti-bot (Pix e Cartão)
  const authUser = useAuthStore((s) => s.user);
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(authUser?.name || '');
  const [customerEmail, setCustomerEmail] = useState(authUser?.email || '');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardCpf, setCardCpf] = useState('');
  const [cardInstallments, setCardInstallments] = useState('12');
  const [cardError, setCardError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [cardCheckoutUrl, setCardCheckoutUrl] = useState<string | null>(null);

  useEffect(() => {
    if (authUser?.email && !customerEmail) {
      setCustomerEmail(authUser.email);
    }
    if (authUser?.name && !cardHolder) {
      setCardHolder(authUser.name);
    }
  }, [authUser, customerEmail, cardHolder]);

  const openExams = INITIAL_EXAMS.filter((e) => !e.status || e.status === 'publicado');
  const confirmedExams = INITIAL_EXAMS.filter((e) => e.status === 'confirmado');
  const predictedExams = INITIAL_EXAMS.filter((e) => e.status === 'previsto');
  const rumorExams = INITIAL_EXAMS.filter((e) => e.status === 'rumor');

  // Sincroniza plano/aba inicial ao abrir o modal
  useEffect(() => {
    if (isOpen) {
      if (initialSelectedPlan && initialSelectedPlan !== 'aspirante') {
        setSelectedPlanToBuy(initialSelectedPlan);
      }
      setActiveTab(initialTab);
      setPaymentMethod('pix');
      setCardError(null);
      if ( typeof window !== 'undefined') {
        const savedTarget = localStorage.getItem('argus_target_exam');
        if (savedTarget) setTargetExamForLaunch(savedTarget);
      }
    }
  }, [isOpen, initialSelectedPlan, initialTab]);

  // Calcula valor oficial do plano escolhido (unificado em todo o sistema)
  const getBaseChargeAmount = (plan: SubscriptionPlan, cycle: 'monthly' | 'annual'): number => {
    if (plan === 'lancamento') return 97.00;
    if (plan === 'pro') return cycle === 'annual' ? 588.00 : 99.00;
    if (plan === 'elite') return cycle === 'annual' ? 1068.00 : 189.00;
    if (plan === 'black') return cycle === 'annual' ? 1497.00 : 197.00;
    return 0;
  };

  const baseAmount = getBaseChargeAmount(selectedPlanToBuy, billingCycle);
  // Anti-abuso: cupons não acumulam sobre o Passe de R$ 97 (que já tem 80% de desconto embutido)
  const effectiveDiscountPercent = selectedPlanToBuy === 'lancamento' ? 0 : (appliedCoupon?.discountPercent || 0);
  const finalAmount = Math.round(baseAmount * (1 - effectiveDiscountPercent / 100) * 100) / 100;

  const handleApplyCoupon = () => {
    setCouponFeedback(null);
    if (selectedPlanToBuy === 'lancamento') {
      setCouponFeedback('O Passe de R$ 97 já possui desconto máximo de lote promocional e não acumula cupons.');
      return;
    }
    const clean = couponInput.trim().toUpperCase();
    if (!clean) return;
    const found = AVAILABLE_COUPONS.find((c) => c.code.toUpperCase() === clean);
    if (found) {
      setAppliedCoupon({ code: found.code, discountPercent: found.discountPercent });
      setCouponFeedback(`Cupom ${found.code} aplicado (-${found.discountPercent}% OFF)!`);
    } else {
      setAppliedCoupon(null);
      setCouponFeedback('Cupom inválido ou expirado.');
    }
  };

  // Buscar / Criar cobrança apenas quando na aba checkout (com CPF, e-mail e CAPTCHA/sessão válidos)
  useEffect(() => {
    if (!isOpen || activeTab !== 'checkout' || paymentMethod !== 'pix') return;
    const cpfDigits = cardCpf.replace(/\D/g, '');
    const authState = useAuthStore.getState();
    const effectiveEmail = (authState.user?.email || customerEmail || '').trim().toLowerCase();
    const hasRealAuthToken = Boolean(authState.token && !authState.token.startsWith('jwt_mock_'));

    if (cpfDigits.length < 11 || !effectiveEmail.includes('@')) return;
    if (!hasRealAuthToken && !turnstileToken) return;

    let isMounted = true;
    const loadCheckout = async () => {
      try {
        const token = authState.token;
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (token && !token.startsWith('jwt_mock_')) {
          headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch('/api/checkout', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            planId: selectedPlanToBuy,
            billingCycle: selectedPlanToBuy === 'black' ? 'vitalicio' : selectedPlanToBuy === 'lancamento' ? 'annual' : billingCycle,
            paymentMethod: 'pix',
            userEmail: effectiveEmail,
            userName: cardHolder.trim() || authState.user?.name || 'Concurseiro',
            cpfCnpj: cpfDigits,
            turnstileToken: turnstileToken || undefined,
            couponCode: selectedPlanToBuy === 'lancamento' ? undefined : appliedCoupon?.code,
            targetExam: selectedPlanToBuy === 'lancamento' ? targetExamForLaunch : undefined,
          }),
        });
        const data = await res.json();
        if (isMounted && data.success) {
          setCardError(null);
          setTransactionId(data.transactionId);
          setPaymentStatus('pending_payment');
          trackConversion.initiateCheckout(selectedPlanToBuy, data.amount || finalAmount);
          if (data.pix) {
            setPixCode(data.pix.copyPasteCode);
            setQrCodeImg(data.pix.qrCodeUrl);
          }
        } else if (isMounted && !data.success && data.error) {
          setCardError(data.error);
        }
      } catch (err) {
        console.warn('Erro ao inicializar checkout:', err);
      }
    };

    const timer = setTimeout(loadCheckout, 650);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [isOpen, activeTab, selectedPlanToBuy, billingCycle, paymentMethod, appliedCoupon, targetExamForLaunch, finalAmount, cardCpf, cardHolder, customerEmail, turnstileToken]);

  // Polling automático da confirmação do webhook a cada 3 segundos
  useEffect(() => {
    if (!isOpen || !transactionId || paymentStatus === 'confirmed') return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/checkout?txId=${transactionId}`);
        const data = await res.json();
        if (data.success && data.status === 'confirmed') {
          setPaymentStatus('confirmed');
          clearInterval(interval);
          trackConversion.purchase(transactionId, data.amount || finalAmount, selectedPlanToBuy);
          onUpgradePlan(selectedPlanToBuy);
          setTimeout(() => {
            onClose();
          }, 1500);
        }
      } catch {}
    }, 3000);

    return () => clearInterval(interval);
  }, [isOpen, transactionId, paymentStatus, selectedPlanToBuy, onUpgradePlan, onClose, finalAmount]);

  if (!isOpen) return null;

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSelectPlanAndGoToCheckout = (plan: SubscriptionPlan) => {
    setSelectedPlanToBuy(plan);
    setPaymentMethod('pix');
    analytics.track('paywall_cta_clicked', {
      planId: plan,
      billingCycle,
      source: 'pricing_modal',
    });
    setActiveTab('checkout');
  };

  // Confirmação de Pagamento (Pix ou Cartão via Checkout Seguro Asaas)
  const handleConfirmPayment = async () => {
    setCardError(null);
    const cpfDigits = cardCpf.replace(/\D/g, '');
    const authState = useAuthStore.getState();
    const effectiveEmail = (authState.user?.email || customerEmail || '').trim().toLowerCase();

    if (!effectiveEmail.includes('@')) {
      setCardError('Informe o seu e-mail acima para vincular o pagamento à sua conta.');
      return;
    }

    if (paymentMethod === 'card') {
      if (!cardHolder.trim() || cpfDigits.length < 11) {
        setCardError('Informe seu nome completo e o CPF (11 dígitos) acima para abrir o pagamento seguro por cartão.');
        return;
      }
      setIsProcessing(true);
      try {
        const token = authState.token;
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (token && !token.startsWith('jwt_mock_')) {
          headers.Authorization = `Bearer ${token}`;
        }
        const createRes = await fetch('/api/checkout', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            planId: selectedPlanToBuy,
            billingCycle: selectedPlanToBuy === 'black' ? 'vitalicio' : selectedPlanToBuy === 'lancamento' ? 'annual' : billingCycle,
            paymentMethod: 'card',
            installments: Number(cardInstallments) || 1,
            userEmail: effectiveEmail,
            userName: cardHolder.trim(),
            cpfCnpj: cpfDigits,
            turnstileToken: turnstileToken || undefined,
            couponCode: selectedPlanToBuy === 'lancamento' ? undefined : appliedCoupon?.code,
            targetExam: selectedPlanToBuy === 'lancamento' ? targetExamForLaunch : undefined,
          }),
        });
        const createData = await createRes.json().catch(() => null);
        setIsProcessing(false);
        if (!createRes.ok || !createData?.success) {
          setCardError(createData?.error || 'Conclua a verificação anti-bot acima (ou faça login) para gerar a fatura segura por cartão.');
          return;
        }
        if (createData.transactionId) {
          setTransactionId(createData.transactionId);
        }
        if (createData.checkoutUrl) {
          setCardCheckoutUrl(createData.checkoutUrl);
          if (typeof window !== 'undefined' && createData.checkoutUrl.startsWith('http')) {
            window.open(createData.checkoutUrl, '_blank', 'noopener,noreferrer');
          }
        }
        setCardError('Fatura criptografada pronta! Se não abriu automaticamente, clique no botão verde abaixo. Assim que aprovada, seu plano libera sozinho.');
      } catch {
        setIsProcessing(false);
        setCardError('Não foi possível abrir o checkout de cartão agora. Tente novamente ou pague via Pix imediato.');
      }
      return;
    }

    if (!transactionId) {
      setCardError('Informe seu nome, CPF (11 dígitos) e e-mail acima (e aguarde a verificação anti-bot) para emitir o QR Code Pix oficial.');
      return;
    }

    setIsProcessing(true);
    try {
      const token = useAuthStore.getState().token;
      const headers: Record<string, string> = {};
      if (token && !token.startsWith('jwt_mock_')) {
        headers.Authorization = `Bearer ${token}`;
      }
      const checkRes = await fetch(`/api/checkout?txId=${encodeURIComponent(transactionId)}`, {
        method: 'GET',
        headers,
        cache: 'no-store',
      });
      const checkData = await checkRes.json().catch(() => null);

      if (!checkRes.ok || !checkData?.success || checkData?.status !== 'confirmed') {
        setIsProcessing(false);
        setCardError(
          paymentMethod === 'pix'
            ? '⏳ Pagamento Pix ainda não confirmado pelo Banco Central / Asaas. Conclua o Pix no app do seu banco e aguarde alguns segundos.'
            : '⏳ Pagamento ainda não confirmado pela operadora. Utilize o Pix para aprovação instantânea.'
        );
        return;
      }

      setPaymentStatus('confirmed');

      const matchedExamObj = INITIAL_EXAMS.find(
        (e) =>
          e.title.toLowerCase().includes(targetExamForLaunch.toLowerCase()) ||
          targetExamForLaunch.toLowerCase().includes(e.title.toLowerCase())
      ) || INITIAL_EXAMS[0];

      try {
        const randBuf = new Uint32Array(1);
        globalThis.crypto.getRandomValues(randBuf);
        const invoiceEntry = {
          id: `INV-${100000 + (randBuf[0] % 900000)}`,
          planId: selectedPlanToBuy,
          billingCycle: selectedPlanToBuy === 'black' ? 'vitalicio' : (selectedPlanToBuy === 'lancamento' ? 'anual' : (billingCycle === 'annual' ? 'anual' : 'mensal')),
          amount: finalAmount,
          status: 'paga' as const,
          paidAt: new Date().toLocaleDateString('pt-BR'),
          paymentMethod: paymentMethod === 'pix' ? ('pix' as const) : ('cartao' as const),
          receiptCode: `AUTH-${Date.now().toString().slice(-6)}`
        };

        localStorage.setItem('learning_ai_subscription_detail', JSON.stringify({
          planId: selectedPlanToBuy,
          status: 'ativa',
          isPayingOrCommitted: true,
          currentPeriodEnd: selectedPlanToBuy === 'black' ? 'Vitalício (Até a Posse)' : selectedPlanToBuy === 'lancamento' ? `Até a prova ou 180 dias (${matchedExamObj.title})` : new Date(Date.now() + (billingCycle === 'annual' ? 365 : 30) * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR'),
          autoRenew: selectedPlanToBuy !== 'lancamento' && selectedPlanToBuy !== 'black',
          billingCycle: selectedPlanToBuy === 'black' ? 'vitalicio' : (selectedPlanToBuy === 'lancamento' ? 'anual' : (billingCycle === 'annual' ? 'anual' : 'mensal')),
          paymentMethodDesc: paymentMethod === 'pix' ? 'Pix Imediato (Banco Central)' : `Cartão de Crédito •••• ${cardNumber.replace(/\D/g, '').slice(-4) || '8821'}`,
          lockedExamTitle: selectedPlanToBuy === 'lancamento' ? matchedExamObj.title : undefined,
          lockedExamId: selectedPlanToBuy === 'lancamento' ? matchedExamObj.id : undefined,
          invoices: [invoiceEntry]
        }));

        if (selectedPlanToBuy === 'lancamento') {
          localStorage.setItem('argus_target_exam', matchedExamObj.title);
          localStorage.setItem('argus_locked_exam_id', matchedExamObj.id);
          localStorage.setItem('argus_locked_exam_title', matchedExamObj.title);
        } else {
          localStorage.removeItem('argus_locked_exam_id');
          localStorage.removeItem('argus_locked_exam_title');
        }
      } catch {}

      analytics.track('subscription_activated', {
        planId: selectedPlanToBuy,
        transactionId,
        provider: paymentMethod === 'pix' ? 'pix_asaas' : 'stripe_direct_card',
        amount: finalAmount,
        isTrial: false,
      });
      onUpgradePlan(selectedPlanToBuy);
      setTimeout(() => {
        setIsProcessing(false);
        onClose();
      }, 1000);
    } catch {
      setIsProcessing(false);
      setCardError('Não foi possível verificar o status do pagamento no momento. Tente novamente em instantes.');
    }
  };

  const proPricing = getPlanPrice('pro', billingCycle);
  const elitePricing = getPlanPrice('elite', billingCycle);

  const planPrices: Record<SubscriptionPlan, { name: string; price: string; period: string; annualTotal: string }> = {
    aspirante: {
      name: 'VISITANTE (SEM ASSINATURA ATIVA)',
      price: formatPrice(0),
      period: 'pré-assinatura',
      annualTotal: 'Bateria diagnóstica personalizada de 7 questões na sua banca escolhida'
    },
    lancamento: {
      name: 'PASSE EDITAL ÚNICO (1 CONCURSO • ATÉ 180 DIAS)',
      price: formatPrice(97),
      period: 'taxa única',
      annualTotal: `Pagamento único de R$ 97,00 • 1 Concurso (${targetExamForLaunch}) válido até a prova ou 180 dias`
    },
    pro: {
      name: 'ASSINATURA PRO (ILIMITADO)',
      price: proPricing.formatted,
      period: '/ mês',
      annualTotal: billingCycle === 'annual' ? `Cobrado anualmente: R$ 588,00/ano (equivalente a R$ 49,00/mês • 51% OFF)` : 'Cobrança mensal avulsa de R$ 99,00/mês • No Anual pague só R$ 49,00/mês'
    },
    elite: {
      name: 'ASSINATURA VIP ELITE',
      price: elitePricing.formatted,
      period: '/ mês',
      annualTotal: billingCycle === 'annual' ? `Cobrado anualmente: R$ 1.068,00/ano (equivalente a R$ 89,00/mês • 53% OFF)` : 'Cobrança mensal avulsa de R$ 189,00/mês • No Anual pague só R$ 89,00/mês'
    },
    black: {
      name: 'MEMBRO VITALÍCIO BLACK',
      price: billingCycle === 'annual' ? formatPrice(1497) : formatPrice(197),
      period: billingCycle === 'annual' ? 'único' : '/ mês',
      annualTotal: billingCycle === 'annual' ? 'Taxa única de R$ 1.497,00 (ou 12x de R$ 124,75 sem juros no cartão) • Acesso Vitalício até a posse' : 'Plano recorrente R$ 197,00/mês • Ou pague R$ 1.497,00 único vitalício'
    }
  };

  return (
    <div className="fixed inset-0 z-[110] argus-modal-backdrop flex items-center justify-center p-0 sm:p-5 overflow-hidden animate-fadeIn">
      <div className="glass-panel w-full max-w-5xl h-[100dvh] sm:h-auto sm:max-h-[92dvh] rounded-none sm:rounded-3xl border-0 sm:border border-slate-200 dark:border-indigo-500/30 relative shadow-2xl my-auto overflow-hidden flex flex-col bg-white dark:bg-dark-surface transition-all">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Fechar janela de planos e pagamento"
          className="absolute top-3 sm:top-4 right-3 sm:right-4 text-slate-500 hover:text-slate-900 dark:hover:text-white p-2 rounded-xl bg-slate-100 dark:bg-dark-card border border-slate-200 dark:border-white/10 transition-colors z-20 cursor-pointer"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Modal Top Header with Segmented Navigation Tabs */}
        <div className="px-3.5 sm:px-6 pt-3.5 sm:pt-5 pb-3 sm:pb-4 border-b border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pr-12 sm:pr-14 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <Crown className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-500" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-xl font-black text-slate-900 dark:text-white tracking-tight truncate">
                Planos &amp; Checkout Oficial (R$ BRL)
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                Liberação via Pix imediato ou Cartão em até 12x
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Tab Pill Switcher */}
            <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto p-1 rounded-xl sm:rounded-2xl bg-slate-100 dark:bg-dark-card border border-slate-200 dark:border-white/10">
              <button
                onClick={() => setActiveTab('plans')}
                className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'plans'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>1. Escolher Plano</span>
              </button>
              <button
                onClick={() => setActiveTab('checkout')}
                className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'checkout'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                <span>2. Pagamento</span>
                {selectedPlanToBuy !== 'aspirante' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* TAB 1: COMPARADOR DE PLANOS */}
        {activeTab === 'plans' && (
          <div className="p-4 sm:p-8 animate-fadeIn space-y-6 overflow-y-auto overscroll-contain flex-1">
            
            {/* VIP Banner: Oferta Fechada de Lançamento (Passe Até a Prova - R$ 97) */}
            <div className="relative p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-orange-500/15 via-amber-500/15 to-emerald-500/15 border-2 border-orange-500/60 shadow-xl overflow-hidden animate-fadeIn">
              <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 fill-slate-950" />
                      OFERTA DE LANÇAMENTO • LOTE FUNDADOR
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-orange-700 dark:text-orange-300 border border-amber-500/30 text-[11px] font-black">
                      Condição por tempo limitado
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-orange-500/20 text-orange-700 dark:text-orange-300 text-[10px] font-black uppercase tracking-wider">
                      🔒 Blindado para 1 Concurso à Sua Escolha • Sem Mensalidade
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <PlanIcon plan="lancamento" size="lg" className="mt-0.5" />
                    <div className="min-w-0 space-y-1.5">
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                        Passe Edital Único: Acesso Completo ao Seu Concurso por R$ 97,00
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                        Pague uma única vez <strong className="text-orange-600 dark:text-orange-400 font-extrabold">R$ 97,00</strong> (no Pix ou Cartão) e tenha Copiloto Cognitivo, Arena 60/40, Smart Vade Mecum, Flashcards SRS e Diagnóstico Psicométrico liberados exclusivamente para o concurso selecionado abaixo até a data da prova (limite de até 180 dias).
                      </p>
                    </div>
                  </div>
                  <div className="pt-1 space-y-2 max-w-xl">
                    <label htmlFor="modal-launch-exam-select" className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                      Selecione o Concurso que será vinculado ao seu Passe de R$ 97:
                    </label>
                    <select
                      id="modal-launch-exam-select"
                      value={targetExamForLaunch}
                      onChange={(e) => {
                        setTargetExamForLaunch(e.target.value);
                        try { localStorage.setItem('argus_target_exam', e.target.value); } catch {}
                      }}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-dark-surface border-2 border-orange-500/50 text-base sm:text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 cursor-pointer"
                    >
                      <optgroup label="🟢 Concursos Abertos / Edital Publicado">
                        {openExams.map((exam) => (
                          <option key={exam.id} value={exam.title}>
                            {exam.title} ({exam.banca})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="🔵 Confirmados & Autorizados">
                        {confirmedExams.map((exam) => (
                          <option key={exam.id} value={exam.title}>
                            {exam.title} ({exam.banca})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="🟡 Previstos no Orçamento 2026">
                        {predictedExams.map((exam) => (
                          <option key={exam.id} value={exam.title}>
                            {exam.title} ({exam.banca})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="🟣 Rumores Quentes & Em Estudo">
                        {rumorExams.map((exam) => (
                          <option key={exam.id} value={exam.title}>
                            {exam.title} ({exam.banca})
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:items-end justify-center shrink-0 space-y-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">R$ 97,00</span>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">/ único</span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    ✓ Pix Imediato ou Cartão em até 12x
                  </span>
                  <button
                    onClick={() => handleSelectPlanAndGoToCheckout('lancamento')}
                    className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Comprar Passe R$ 97 (Pix / Cartão)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Billing Cycle Switcher for Subscription Plans */}
            <div className="text-center max-w-md mx-auto pt-2">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Ou escolha por assinatura com todos os concursos liberados:</p>
              <div className="inline-flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-dark-card border border-slate-200 dark:border-white/10">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    billingCycle === 'monthly' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Mensal
                </button>
                <button
                  onClick={() => setBillingCycle('annual')}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    billingCycle === 'annual' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>Anual</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500 text-black font-black">
                    51% OFF
                  </span>
                </button>
              </div>
            </div>

            {/* 3 Core Plans Grid (Pro, Elite, Black Vitalício) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              
              {/* PLANO PRO (COPILOTO COGNITIVO) */}
              <div
                className="p-6 rounded-3xl border-2 border-indigo-600 dark:border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 relative shadow-xl shadow-indigo-600/10 flex flex-col justify-between glow-brand"
              >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-black uppercase tracking-wider shadow-md">
                  Mais Popular
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlanIcon plan="pro" size="md" />
                      <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                        PRO • COPILOTO COGNITIVO
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 mb-5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-slate-900 dark:text-white">
                        {planPrices.pro.price}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">/ mês</span>
                    </div>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                      {planPrices.pro.annualTotal}
                    </p>
                  </div>

                  <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-200">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>Todos os Concursos Liberados</strong> (Troca Livre)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>Banco de Questões Ilimitado</strong> com TRI</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>100 Diagnósticos IA / dia</strong> nas pegadinhas</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>50 interações / dia</strong> com o Copiloto</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>Upload Ilimitado de Editais PDF</strong> (80/20)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>3 correções de Discursivas / mês</strong> com IA</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-indigo-200 dark:border-indigo-500/20">
                  <button
                    onClick={() => handleSelectPlanAndGoToCheckout('pro')}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs tracking-wide shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Assinar Plano Pro</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* PLANO ELITE (CARREIRAS JURÍDICAS & DISCURSIVAS) */}
              <div
                className="p-6 rounded-3xl border border-amber-300 dark:border-amber-500/40 bg-amber-50/40 dark:bg-amber-950/20 flex flex-col justify-between hover:border-amber-400 transition-all shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlanIcon plan="elite" size="md" />
                      <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                        VIP ELITE • CARREIRAS JURÍDICAS
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 mb-5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-slate-900 dark:text-white">
                        {planPrices.elite.price}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">/ mês</span>
                    </div>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                      {planPrices.elite.annualTotal}
                    </p>
                  </div>

                  <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-200">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>Tudo do Plano Pro</strong> incluído</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>Comparador de Nota de Corte Real</strong> histórico</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>20 correções de Discursivas / mês</strong> com espelho</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>Diagnóstico Cognitivo IA</strong> de prova real</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>Prioridade Máxima</strong> na fila de IA e App VIP</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-amber-200 dark:border-amber-500/20">
                  <button
                    onClick={() => handleSelectPlanAndGoToCheckout('elite')}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-xs tracking-wide shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Assinar Plano VIP Elite</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* PLANO BLACK VITALÍCIO (MEMBRO FUNDADOR) */}
              <div
                className="preserve-dark p-6 rounded-3xl border-2 border-amber-400 bg-gradient-to-b from-slate-950 via-[#0c1222] to-slate-950 text-white relative shadow-2xl flex flex-col justify-between"
              >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-lg flex items-center gap-1 whitespace-nowrap">
                  <Sparkles className="w-3 h-3 fill-slate-950" />
                  MEMBRO FUNDADOR • ATÉ A POSSE
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlanIcon plan="black" size="md" />
                      <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        BLACK VITALÍCIO
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 mb-5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-white">R$ 1.497,00</span>
                      <span className="text-xs text-amber-400">/ único</span>
                    </div>
                    <p className="text-xs text-amber-300/90 font-medium mt-1">
                      No Pix ou em até 12x de R$ 124,75 sem juros no cartão • Sem mensalidades
                    </p>
                  </div>

                  <ul className="space-y-2.5 text-xs text-slate-200">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                      <span><strong>Acesso Vitalício Perpétuo</strong> até a posse</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                      <span><strong>Todos os Concursos e Editais</strong> ilimitados</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                      <span><strong>Correções ILIMITADAS</strong> de Peças OAB & Redações</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                      <span><strong>Simulador de Prova Oral</strong> (Voz + Banca IA)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                      <span><strong>Animal Guardião:</strong> Fênix Dourada Mítica 🔥</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                      <span><strong>Suporte Prioritário VIP</strong> no WhatsApp</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10">
                  <button
                    onClick={() => handleSelectPlanAndGoToCheckout('black')}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-400/25 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span className="text-slate-950" style={{ color: '#020617' }}>Garantir Vitalício Black</span>
                    <ArrowRight className="w-4 h-4 text-slate-950" style={{ color: '#020617' }} />
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: CHECKLIST DE PAGAMENTO & CHECKOUT (PIX E CARTÃO) */}
        {activeTab === 'checkout' && (
          <PricingCheckoutView
            selectedPlanToBuy={selectedPlanToBuy}
            billingCycle={billingCycle}
            planPrices={planPrices}
            baseAmount={baseAmount}
            finalAmount={finalAmount}
            effectiveDiscountPercent={effectiveDiscountPercent}
            appliedCoupon={appliedCoupon}
            couponInput={couponInput}
            setCouponInput={setCouponInput}
            couponFeedback={couponFeedback}
            onApplyCoupon={handleApplyCoupon}
            targetExamForLaunch={targetExamForLaunch}
            setTargetExamForLaunch={setTargetExamForLaunch}
            openExams={openExams}
            confirmedExams={confirmedExams}
            predictedExams={predictedExams}
            rumorExams={rumorExams}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            qrCodeImg={qrCodeImg}
            pixCode={pixCode}
            isCopied={isCopied}
            onCopyPix={handleCopyPix}
            cardNumber={cardNumber}
            setCardNumber={setCardNumber}
            cardHolder={cardHolder}
            setCardHolder={setCardHolder}
            customerEmail={customerEmail}
            setCustomerEmail={setCustomerEmail}
            cardCpf={cardCpf}
            setCardCpf={setCardCpf}
            cardExpiry={cardExpiry}
            setCardExpiry={setCardExpiry}
            cardCvv={cardCvv}
            setCardCvv={setCardCvv}
            cardInstallments={cardInstallments}
            setCardInstallments={setCardInstallments}
            cardError={cardError}
            cardCheckoutUrl={cardCheckoutUrl}
            showTurnstile={!authUser || !useAuthStore.getState().token || useAuthStore.getState().token?.startsWith('jwt_mock_')}
            onTurnstileVerify={(t) => setTurnstileToken(t)}
            onTurnstileExpire={() => setTurnstileToken('')}
            isProcessing={isProcessing}
            paymentStatus={paymentStatus}
            onConfirmPayment={handleConfirmPayment}
            onBackToPlans={() => setActiveTab('plans')}
            formatPrice={formatPrice}
          />
        )}

        {/* Security & Guarantee Footer (Compacto no Mobile e Desktop) */}
        <div className="px-3 py-2 sm:px-6 sm:py-2.5 bg-slate-50/90 dark:bg-dark-card/70 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:gap-x-5 text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" /> Garantia 7 dias
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" /> Pix ou Cartão (R$)
          </span>
          <span className="inline-flex items-center gap-1">
            <Lock className="w-3 h-3 text-emerald-500 shrink-0" /> Criptografia 256-bit
          </span>
        </div>

      </div>
    </div>
  );
};
