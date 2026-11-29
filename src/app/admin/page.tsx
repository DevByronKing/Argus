'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  ShieldCheck,
  Database,
  Lock,
  ArrowLeft,
  RefreshCw,
  FileUp,
  KeyRound,
  AlertTriangle,
  UserPlus,
  Users,
  Mail,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { AdminQuestionIngestModal } from '@/components/AdminQuestionIngestModal';
import { AuthModal } from '@/components/AuthModal';

interface AuditLogItem {
  id: string;
  event_type: string;
  severity: string;
  source_ip: string;
  actor_email?: string;
  route?: string;
  details?: Record<string, unknown>;
  created_at: string;
}

interface BetaProfileItem {
  id: string;
  email: string;
  full_name?: string | null;
  war_name?: string | null;
  subscription_tier?: string | null;
  subscription_status?: string | null;
  updated_at?: string | null;
}

interface LeadAdminItem {
  id: string;
  name?: string;
  email?: string;
  phone?: string | null;
  target_edital?: string;
  editalSlug?: string;
  examTitle?: string;
  created_at?: string;
  createdAt?: string;
}

export default function AdminPortalPage() {
  const { token, user } = useAuthStore();
  const [adminKeyInput, setAdminKeyInput] = useState('');
  const [activeAdminKey, setActiveAdminKey] = useState('');
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authMethod, setAuthMethod] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dbLogs, setDbLogs] = useState<AuditLogItem[]>([]);
  const [betaProfiles, setBetaProfiles] = useState<BetaProfileItem[]>([]);
  const [betaWarning, setBetaWarning] = useState<string | null>(null);
  const [leadsList, setLeadsList] = useState<LeadAdminItem[]>([]);
  const [leadsTotal, setLeadsTotal] = useState(0);
  const [leadsSource, setLeadsSource] = useState<'supabase' | 'memory' | null>(null);
  const [leadsWarning, setLeadsWarning] = useState<string | null>(null);

  const [betaEmailInput, setBetaEmailInput] = useState('');
  const [betaPlanInput, setBetaPlanInput] = useState<'lancamento' | 'pro' | 'elite' | 'black'>('pro');
  const [isUpdatingBeta, setIsUpdatingBeta] = useState(false);
  const [betaFeedback, setBetaFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [isIngestOpen, setIsIngestOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const buildAuthHeaders = useCallback(
    (explicitAdminKey?: string): Record<string, string> => {
      const headers: Record<string, string> = {};
      if (token && !token.startsWith('jwt_mock_')) {
        headers.Authorization = `Bearer ${token}`;
      }
      const keyToUse = (explicitAdminKey ?? activeAdminKey).trim();
      if (keyToUse) {
        headers['x-admin-key'] = keyToUse;
      }
      return headers;
    },
    [token, activeAdminKey]
  );

  const verifyAndLoadAdminData = useCallback(
    async (explicitAdminKey?: string) => {
      setIsChecking(true);
      setErrorMsg(null);
      try {
        const headers = buildAuthHeaders(explicitAdminKey);

        const sessionRes = await fetch('/api/admin/session', { headers });
        const sessionData = await sessionRes.json();

        if (!sessionRes.ok || !sessionData.isAdmin) {
          setIsAuthorized(false);
          setErrorMsg(
            sessionData.error ||
              'Acesso negado: esta conta não está cadastrada em ADMIN_EMAILS, ADMIN_USER_IDS ou admin_allowlist no servidor.'
          );
          return;
        }

        if (explicitAdminKey !== undefined) {
          setActiveAdminKey(explicitAdminKey.trim());
        }

        setIsAuthorized(true);
        setAuthMethod(sessionData.method || 'server_allowlist');
        setAdminEmail(sessionData.email || user?.email || null);

        const [logsRes, betaRes, leadsRes] = await Promise.all([
          fetch('/api/admin/audit-logs', { headers }),
          fetch('/api/admin/beta-testers', { headers }),
          fetch('/api/leads', { headers }),
        ]);

        const [logsData, betaData, leadsData] = await Promise.all([
          logsRes.json().catch(() => ({})),
          betaRes.json().catch(() => ({})),
          leadsRes.json().catch(() => ({})),
        ]);

        if (logsRes.ok && logsData.success) {
          setDbLogs(Array.isArray(logsData.dbLogs) ? logsData.dbLogs : []);
        }
        if (betaRes.ok && betaData.success) {
          setBetaProfiles(Array.isArray(betaData.profiles) ? betaData.profiles : []);
          setBetaWarning(betaData.warning || null);
        }
        if (leadsRes.ok && leadsData.success) {
          setLeadsList(Array.isArray(leadsData.leads) ? leadsData.leads : []);
          setLeadsTotal(typeof leadsData.totalLeads === 'number' ? leadsData.totalLeads : 0);
          setLeadsSource(leadsData.source === 'supabase' || leadsData.source === 'memory' ? leadsData.source : null);
          setLeadsWarning(leadsData.warning || null);
        }
      } catch {
        setIsAuthorized(false);
        setErrorMsg('Falha de comunicação ao validar permissões administrativas no servidor.');
      } finally {
        setIsChecking(false);
      }
    },
    [buildAuthHeaders, user?.email]
  );

  useEffect(() => {
    void verifyAndLoadAdminData();
  }, [verifyAndLoadAdminData]);

  const handleBetaAccessChange = async (
    targetEmail: string,
    targetPlan: 'lancamento' | 'pro' | 'elite' | 'black' | 'aspirante',
    action: 'grant' | 'revoke'
  ) => {
    const cleanEmail = targetEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setBetaFeedback({ type: 'err', text: 'Digite o e-mail do testador antes de enviar.' });
      return;
    }

    setIsUpdatingBeta(true);
    setBetaFeedback(null);
    try {
      const headers = {
        ...buildAuthHeaders(),
        'Content-Type': 'application/json',
      };
      const res = await fetch('/api/admin/beta-testers', {
        method: 'POST',
        headers,
        body: JSON.stringify({ email: cleanEmail, plan: targetPlan, action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setBetaFeedback({
          type: 'err',
          text: data.error || 'Não foi possível atualizar o acesso deste testador.',
        });
        return;
      }

      setBetaFeedback({ type: 'ok', text: data.message || 'Acesso atualizado!' });
      if (action === 'grant' && cleanEmail === betaEmailInput.trim().toLowerCase()) {
        setBetaEmailInput('');
      }
      await verifyAndLoadAdminData();
    } catch {
      setBetaFeedback({
        type: 'err',
        text: 'Erro de rede ao comunicar com /api/admin/beta-testers.',
      });
    } finally {
      setIsUpdatingBeta(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-slate-50 dark:bg-[#050814] text-slate-900 dark:text-slate-100 px-4 py-6 sm:py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold hover:bg-slate-100 dark:hover:bg-white/10 transition shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao Argus</span>
            </Link>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-blue-600 dark:text-cyan-400 shrink-0" />
                <span>Portal Administrativo &amp; Segurança (SecOps)</span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Autorização exclusiva via validação JWT + Allowlist no servidor / ADMIN_API_KEY
              </p>
            </div>
          </div>

          {isAuthorized && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsIngestOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-lg shadow-blue-500/20 cursor-pointer"
              >
                <FileUp className="w-4 h-4" />
                <span>Ingestão de Provas Oficiais</span>
              </button>
              <button
                type="button"
                onClick={() => verifyAndLoadAdminData()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Atualizar</span>
              </button>
            </div>
          )}
        </div>

        {isChecking ? (
          <div className="rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 p-10 text-center text-sm font-semibold text-slate-500">
            Validando credenciais administrativas diretamente no servidor...
          </div>
        ) : !isAuthorized ? (
          <div className="rounded-3xl bg-white dark:bg-[#0b1022] border border-rose-200 dark:border-rose-500/30 p-5 sm:p-8 max-w-2xl mx-auto space-y-5 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  Acesso Restrito à Administração
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {errorMsg}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 text-xs space-y-2 text-slate-600 dark:text-slate-300">
              <p className="font-bold text-slate-800 dark:text-white">
                Como liberar seu usuário como Admin:
              </p>
              <p>
                1. Defina <code className="font-mono font-bold">ADMIN_EMAILS</code> ou{' '}
                <code className="font-mono font-bold">ADMIN_USER_IDS</code> nas variáveis de ambiente do servidor e faça login com sua conta Supabase.
              </p>
              <p>
                2. Ou cadastre seu UUID/e-mail na tabela{' '}
                <code className="font-mono font-bold">public.admin_allowlist</code> pelo SQL Editor do Supabase.
              </p>
              <p>
                3. Alternativamente, informe abaixo sua <code className="font-mono font-bold">ADMIN_API_KEY</code> para acesso via chave de servidor:
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void verifyAndLoadAdminData(adminKeyInput);
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <div className="relative flex-1">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={adminKeyInput}
                  onChange={(e) => setAdminKeyInput(e.target.value)}
                  placeholder="Cole sua ADMIN_API_KEY (apenas em sessão atual)"
                  className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-base sm:text-xs"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black cursor-pointer"
              >
                Validar Chave Admin
              </button>
            </form>

            <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Já está cadastrado em <code className="font-mono">ADMIN_EMAILS</code> ou <code className="font-mono">admin_allowlist</code>?
              </span>
              <button
                type="button"
                onClick={() => setIsAuthOpen(true)}
                className="px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white/10 dark:hover:bg-white/20 text-white text-xs font-black cursor-pointer"
              >
                Entrar com Minha Conta
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 p-4">
                <div className="text-[11px] font-bold uppercase text-slate-400">Identidade Verificada</div>
                <div className="text-sm font-black mt-1 truncate">{adminEmail || 'Chave de Servidor (ADMIN_API_KEY)'}</div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-1">
                  Método: {authMethod}
                </div>
              </div>
              <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 p-4">
                <div className="text-[11px] font-bold uppercase text-slate-400">Perfis / Testadores</div>
                <div className="text-2xl font-black mt-1">{betaProfiles.length}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Contas recentes em profiles</div>
              </div>
              <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 p-4">
                <div className="text-[11px] font-bold uppercase text-slate-400">Leads SEO</div>
                <div className="text-2xl font-black mt-1">{leadsTotal}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Registros em public.leads</div>
              </div>
              <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 p-4">
                <div className="text-[11px] font-bold uppercase text-slate-400">Ingestão de Provas</div>
                <button
                  type="button"
                  onClick={() => setIsIngestOpen(true)}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 text-xs font-bold cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Abrir Modal de Ingestão PDF</span>
                </button>
              </div>
            </div>

            {/* Acesso Beta em 1 Clique */}
            <div className="rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-emerald-500" />
                  <h2 className="text-sm font-black">Acesso para Testadores Beta (1 Clique)</h2>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Peça para o testador criar conta no Argus e libere pelo e-mail
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                {betaWarning && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-200">
                    {betaWarning}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleBetaAccessChange(betaEmailInput, betaPlanInput, 'grant');
                  }}
                  className="flex flex-col sm:flex-row gap-2.5"
                >
                  <input
                    type="email"
                    required
                    value={betaEmailInput}
                    onChange={(e) => setBetaEmailInput(e.target.value)}
                    placeholder="email-do-testador@gmail.com"
                    className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-base sm:text-sm"
                  />
                  <select
                    value={betaPlanInput}
                    onChange={(e) =>
                      setBetaPlanInput(e.target.value as 'lancamento' | 'pro' | 'elite' | 'black')
                    }
                    className="px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-base sm:text-sm font-bold"
                    aria-label="Selecionar plano beta"
                  >
                    <option value="pro">Plano PRO (Recomendado)</option>
                    <option value="lancamento">Passe Lançamento</option>
                    <option value="elite">Plano Elite</option>
                    <option value="black">Plano Black</option>
                  </select>
                  <button
                    type="submit"
                    disabled={isUpdatingBeta}
                    className="px-5 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-black cursor-pointer shrink-0"
                  >
                    {isUpdatingBeta ? 'Liberando...' : 'Liberar Acesso Beta'}
                  </button>
                </form>

                {betaFeedback && (
                  <div
                    className={`flex items-center gap-2 p-3 rounded-xl text-xs font-bold border ${
                      betaFeedback.type === 'ok'
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {betaFeedback.type === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{betaFeedback.text}</span>
                  </div>
                )}

                {betaProfiles.length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-500">
                    Nenhum perfil encontrado em <code className="font-mono">public.profiles</code>.
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 dark:border-white/10 rounded-2xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-white/5 text-slate-500 uppercase text-[10px]">
                        <tr>
                          <th className="px-4 py-3">E-mail</th>
                          <th className="px-4 py-3">Nome / Guerra</th>
                          <th className="px-4 py-3">Plano</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {betaProfiles.map((p) => (
                          <tr key={p.id}>
                            <td className="px-4 py-3 font-mono text-[11px]">{p.email}</td>
                            <td className="px-4 py-3 font-semibold">
                              {p.full_name || p.war_name || '-'}
                            </td>
                            <td className="px-4 py-3 uppercase font-black">
                              {p.subscription_tier || 'aspirante'}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  p.subscription_status === 'active'
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {p.subscription_status || 'inactive'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isUpdatingBeta}
                                  onClick={() => void handleBetaAccessChange(p.email, 'pro', 'grant')}
                                  className="px-2.5 py-1.5 min-h-[34px] rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold cursor-pointer"
                                >
                                  Liberar PRO
                                </button>
                                <button
                                  type="button"
                                  disabled={isUpdatingBeta}
                                  onClick={() =>
                                    void handleBetaAccessChange(p.email, 'aspirante', 'revoke')
                                  }
                                  className="px-2.5 py-1.5 min-h-[34px] rounded-lg bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-50 text-rose-600 dark:text-rose-300 font-bold cursor-pointer"
                                >
                                  Revogar
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Leads SEO Capturados */}
            <div className="rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Mail className="w-4 h-4 text-cyan-500" />
                  <h2 className="text-sm font-black">Leads SEO Capturados (`public.leads`)</h2>
                  {leadsSource && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        leadsSource === 'supabase'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {leadsSource === 'supabase' ? 'Supabase' : 'Memória'}
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Total: {leadsTotal}
                </span>
              </div>
              {leadsWarning && (
                <div className="mx-5 sm:mx-6 mt-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-200">
                  {leadsWarning}
                </div>
              )}
              {leadsList.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                  <Users className="w-5 h-5 text-slate-400" />
                  <span>Nenhum lead capturado ainda. Envie um teste em /edital/inss-tecnico-seguro-social-2026.</span>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-white/5 text-slate-500 uppercase text-[10px]">
                      <tr>
                        <th className="px-4 py-3">Nome</th>
                        <th className="px-4 py-3">E-mail</th>
                        <th className="px-4 py-3">WhatsApp</th>
                        <th className="px-4 py-3">Edital</th>
                        <th className="px-4 py-3">Data</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {leadsList.map((lead) => (
                        <tr key={lead.id}>
                          <td className="px-4 py-3 font-bold">{lead.name || '-'}</td>
                          <td className="px-4 py-3 font-mono text-[11px]">{lead.email || '-'}</td>
                          <td className="px-4 py-3 font-mono text-[11px]">{lead.phone || '-'}</td>
                          <td className="px-4 py-3">
                            {lead.target_edital || lead.editalSlug || lead.examTitle || '-'}
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px]">
                            {lead.created_at || lead.createdAt || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Audit Logs */}
            <div className="rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-white/10 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                <h2 className="text-sm font-black">Eventos Persistidos de Segurança (`public.security_audit_logs`)</h2>
              </div>
              {dbLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-slate-400" />
                  <span>Nenhum evento crítico persistido no PostgreSQL até o momento (ou Supabase service_role offline).</span>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-white/5 text-slate-500 uppercase text-[10px]">
                      <tr>
                        <th className="px-4 py-3">Data</th>
                        <th className="px-4 py-3">Evento</th>
                        <th className="px-4 py-3">Severidade</th>
                        <th className="px-4 py-3">IP</th>
                        <th className="px-4 py-3">Rota</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {dbLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="px-4 py-3 font-mono text-[11px]">{log.created_at}</td>
                          <td className="px-4 py-3 font-bold">{log.event_type}</td>
                          <td className="px-4 py-3">{log.severity}</td>
                          <td className="px-4 py-3 font-mono">{log.source_ip}</td>
                          <td className="px-4 py-3 font-mono">{log.route || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <AdminQuestionIngestModal
        isOpen={isIngestOpen}
        onClose={() => setIsIngestOpen(false)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          void verifyAndLoadAdminData();
        }}
      />
    </div>
  );
}
