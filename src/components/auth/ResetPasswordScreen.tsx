'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  KeyRound,
  Mail,
} from 'lucide-react';
import { getSupabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/useAuthStore';
import { BrandLogo } from '@/components/BrandLogo';

type ScreenState = 'verifying' | 'ready' | 'expired' | 'success';

export function ResetPasswordScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [screenState, setScreenState] = useState<ScreenState>('verifying');
  const [statusNote, setStatusNote] = useState('Validando seu link seguro de recuperação...');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Reenvio rápido caso o link tenha expirado
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let isMounted = true;
    const supabase = getSupabase();

    if (!supabase) {
      setScreenState('expired');
      setStatusNote('Serviço de autenticação indisponível neste ambiente.');
      return;
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (event === 'PASSWORD_RECOVERY' || (session?.user && event === 'SIGNED_IN')) {
        setScreenState('ready');
        setFormError(null);
      }
    });

    const initializeRecoverySession = async () => {
      try {
        const hashRaw = typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') : '';
        const hashParams = new URLSearchParams(hashRaw);

        const errorDesc =
          searchParams.get('error_description') ||
          hashParams.get('error_description') ||
          (searchParams.get('expired') === '1' ? 'Este link expirou ou já foi utilizado.' : null);

        if (errorDesc) {
          if (isMounted) {
            setScreenState('expired');
            setStatusNote(decodeURIComponent(errorDesc.replace(/\+/g, ' ')));
          }
          return;
        }

        const code = searchParams.get('code');
        const tokenHash = searchParams.get('token_hash');
        const typeParam = searchParams.get('type') || hashParams.get('type');
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');

        if (code) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (!error && data.session) {
            if (typeof window !== 'undefined') {
              window.history.replaceState(null, '', window.location.pathname);
            }
            if (isMounted) setScreenState('ready');
            return;
          }
        }

        if (tokenHash && (!typeParam || typeParam === 'recovery')) {
          const { data, error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: 'recovery',
          });
          if (!error && data.session) {
            if (typeof window !== 'undefined') {
              window.history.replaceState(null, '', window.location.pathname);
            }
            if (isMounted) setScreenState('ready');
            return;
          }
        }

        if (accessToken && refreshToken) {
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (!error && data.session) {
            if (typeof window !== 'undefined') {
              window.history.replaceState(null, '', window.location.pathname);
            }
            if (isMounted) setScreenState('ready');
            return;
          }
        }

        const { data: existing } = await supabase.auth.getSession();
        if (existing.session?.user) {
          if (isMounted) setScreenState('ready');
          return;
        }

        // Pequena janela extra para o SDK processar o hash implícito caso ainda esteja em andamento
        await new Promise((resolve) => setTimeout(resolve, 500));
        const { data: retrySession } = await supabase.auth.getSession();
        if (retrySession.session?.user) {
          if (isMounted) setScreenState('ready');
          return;
        }

        if (isMounted) {
          setScreenState('expired');
          setStatusNote(
            'Este link de redefinição é inválido, expirou ou já foi utilizado. Solicite um novo link abaixo.'
          );
        }
      } catch {
        if (isMounted) {
          setScreenState('expired');
          setStatusNote('Não foi possível validar o link de recuperação. Solicite um novo envio.');
        }
      }
    };

    void initializeRecoverySession();

    return () => {
      isMounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [searchParams]);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (password.length < 8) {
      setFormError('A nova senha deve ter pelo menos 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setFormError('As senhas digitadas não coincidem.');
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setFormError('Cliente de autenticação indisponível.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.auth.updateUser({ password });
      if (error) {
        setFormError(error.message || 'Não foi possível atualizar sua senha. Tente solicitar um novo link.');
        return;
      }

      if (data.user) {
        const sessionRes = await supabase.auth.getSession();
        const token = sessionRes.data.session?.access_token || '';
        const fullName =
          (typeof data.user.user_metadata?.full_name === 'string' && data.user.user_metadata.full_name) ||
          data.user.email?.split('@')[0] ||
          'Aluno Concurseiro';

        if (token) {
          useAuthStore.getState().setAuth(
            {
              id: data.user.id,
              email: data.user.email || '',
              name: fullName,
              role: 'student',
            },
            token
          );
        }
      }

      setScreenState('success');
      setTimeout(() => {
        router.replace('/');
      }, 2500);
    } catch {
      setFormError('Erro de conexão ao salvar sua nova senha. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setResendFeedback(null);
    const cleanEmail = recoveryEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setResendFeedback({ ok: false, text: 'Informe um e-mail válido.' });
      return;
    }

    setIsResending(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setResendFeedback({
          ok: true,
          text: data.message || 'Se o e-mail estiver cadastrado, enviaremos um novo link em instantes.',
        });
      } else {
        setResendFeedback({
          ok: false,
          text:
            data.error ||
            'Não foi possível reenviar por aqui. Volte ao início e use "Esqueci minha senha" na tela de login.',
        });
      }
    } catch {
      setResendFeedback({ ok: false, text: 'Falha de rede ao solicitar novo link.' });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="preserve-dark min-h-[100dvh] w-full flex items-center justify-center bg-[#090D16] px-4 py-8 text-white overflow-x-hidden">
      <div className="w-full max-w-md rounded-3xl bg-[#11182c] border border-white/10 shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <Link href="/" className="inline-flex flex-col items-center gap-2">
            <BrandLogo size={52} showGlow />
            <span className="text-xl font-black tracking-tight text-white">Argus</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[11px] font-bold uppercase tracking-wider">
            <KeyRound className="w-3.5 h-3.5" />
            Redefinição Segura de Senha
          </span>
        </div>

        {screenState === 'verifying' && (
          <div className="py-6 text-center space-y-4">
            <Loader2 className="w-10 h-10 text-blue-400 animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate-200">{statusNote}</p>
          </div>
        )}

        {screenState === 'ready' && (
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <p className="text-xs text-slate-300 text-center leading-relaxed">
              Crie sua nova senha de acesso ao <strong>Argus</strong>. Use pelo menos 8 caracteres.
            </p>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="new-password"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Nova Senha
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo de 8 caracteres"
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl bg-[#090D16] border border-white/15 text-base sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Confirmar Nova Senha
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="confirm-new-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita a nova senha"
                  className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-[#090D16] border border-white/15 text-base sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-400 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-60 text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Salvando nova senha...</span>
                </>
              ) : (
                <>
                  <span>Salvar Nova Senha</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {screenState === 'expired' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{statusNote}</span>
            </div>

            <form onSubmit={handleResendLink} className="space-y-3">
              <label
                htmlFor="resend-recovery-email"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-300"
              >
                Solicitar Novo Link por E-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="resend-recovery-email"
                  type="email"
                  required
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="seu.email@exemplo.com"
                  className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-[#090D16] border border-white/15 text-base sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-400"
                />
              </div>

              {resendFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold border ${
                    resendFeedback.ok
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                      : 'bg-rose-500/15 border-rose-500/30 text-rose-200'
                  }`}
                >
                  {resendFeedback.text}
                </div>
              )}

              <button
                type="submit"
                disabled={isResending}
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                {isResending ? 'Enviando...' : 'Enviar Novo Link'}
              </button>
            </form>

            <Link
              href="/"
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-bold text-xs flex items-center justify-center"
            >
              Voltar para o Início
            </Link>
          </div>
        )}

        {screenState === 'success' && (
          <div className="py-4 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-black text-white">Senha Redefinida com Sucesso!</h2>
              <p className="text-xs text-slate-300">
                Sua nova senha já está ativa. Redirecionando você para a plataforma...
              </p>
            </div>
            <Link
              href="/"
              className="w-full min-h-[46px] py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <span>Entrar no Argus</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
