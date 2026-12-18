'use client';

import React, { useEffect, useState } from 'react';
import { 
  X, 
  Sparkles, 
  Check, 
  Target, 
  Clock, 
  Award, 
  Zap, 
  ChevronRight, 
  Flame, 
  Shield,
  ShieldCheck, 
  BrainCircuit, 
  BookOpen,
  Crown
} from 'lucide-react';
import {
  Flashcard,
  GuardianAnimalId,
  MistakeEntry,
  StudentProfile,
  SubscriptionPlan,
  UserMetrics,
} from '@/lib/types';
import { INITIAL_METRICS } from '@/lib/examsCatalog';
import { GUARDIAN_ANIMALS } from '@/lib/guardianAnimals';
import {
  GuardianCinematicStage,
  GuardianThumbDock,
} from '@/components/GuardianCinematicStage';
import { GuardianTacticalProgression } from '@/components/GuardianTacticalProgression';
import { useAuthStore } from '@/store/useAuthStore';
import { SupabaseService } from '@/lib/supabaseService';
import { GoogleSignInButton, GoogleIcon } from '@/components/GoogleSignInButton';

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  onSaveProfile: (updated: StudentProfile) => void;
  userPlan: SubscriptionPlan;
  onOpenPricing?: () => void;
  metrics?: UserMetrics;
  mistakes?: MistakeEntry[];
  flashcards?: Flashcard[];
  onNavigateTab?: (tab: string) => void;
  initialSubTab?: 'animal' | 'progressao' | 'dados' | 'conta';
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
  userPlan,
  onOpenPricing,
  metrics,
  mistakes = [],
  flashcards = [],
  onNavigateTab,
  initialSubTab,
}) => {
  const [name, setName] = useState(profile.name || 'Concurseiro');
  const [warName, setWarName] = useState(profile.warName || 'Futuro Servidor');
  const [targetCareer, setTargetCareer] = useState(profile.targetCareer || 'policial');
  const [dailyHoursGoal, setDailyHoursGoal] = useState<number>(profile.dailyHoursGoal || 4);
  const [experienceLevel, setExperienceLevel] = useState(profile.experienceLevel || 'intermediario');
  const [selectedAnimalId, setSelectedAnimalId] = useState<GuardianAnimalId>(profile.guardianAnimalId || 'coruja');
  const [activeSubTab, setActiveSubTab] = useState<'animal' | 'progressao' | 'dados' | 'conta'>(
    initialSubTab || 'animal'
  );
  const { user, token, logout, updateProfile: updateAuthProfile } = useAuthStore();

  useEffect(() => {
    if (isOpen && initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [isOpen, initialSubTab]);

  if (!isOpen) return null;

  const selectedAnimal = GUARDIAN_ANIMALS.find((a) => a.id === selectedAnimalId) || GUARDIAN_ANIMALS[0];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: StudentProfile = {
      ...profile,
      name: name.trim() || 'Concurseiro',
      warName: warName.trim() || 'Futuro Servidor',
      targetCareer: targetCareer as any,
      dailyHoursGoal,
      experienceLevel: experienceLevel as any,
      guardianAnimalId: selectedAnimalId,
      updatedAt: new Date().toISOString()
    };

    onSaveProfile(updated);
    updateAuthProfile(updated);
    if (user?.id) {
      SupabaseService.syncStudentProfile(user.id, updated);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 argus-modal-backdrop animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-3xl my-4 sm:my-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[88dvh] sm:max-h-[92dvh] transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Banner with Selected Animal's Aesthetic */}
        <div
          style={{ color: '#ffffff' }}
          className={`preserve-dark force-white p-6 sm:p-7 bg-gradient-to-r ${selectedAnimal.colorGradient} relative overflow-hidden transition-all duration-500 shrink-0`}
        >
          <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors"
            title="Fechar modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Passaporte Cognitivo do Estudante</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-black/30 text-white text-[11px] font-bold uppercase">
              Plano {userPlan.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-4 mt-3">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-black/40 backdrop-blur-md border border-white/30 overflow-hidden flex items-center justify-center shadow-xl shrink-0 relative">
              {selectedAnimal.avatar3dUrl ? (
                <img
                  src={selectedAnimal.avatar3dUrl}
                  alt={selectedAnimal.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl sm:text-5xl">{selectedAnimal.emoji}</span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-black text-white truncate drop-shadow-sm">
                {name} <span className="text-white/80 font-normal text-sm sm:text-base">({warName})</span>
              </h2>
              <p className="text-xs sm:text-sm text-white/90 font-medium line-clamp-1">
                {selectedAnimal.name} • {selectedAnimal.title}
              </p>
              <p className="text-[11px] text-white/70 italic mt-0.5">
                {selectedAnimal.motto}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs between Animal Selection and Personal Data */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 pt-4 pb-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSubTab('animal')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeSubTab === 'animal'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/5'
              }`}
            >
              <span>🐾 Escolha do Animal Guardião</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('progressao')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeSubTab === 'progressao'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/5'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Progressão Tática (CP)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('dados')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeSubTab === 'dados'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/5'
              }`}
            >
              <span>🎯 Carreira & Metas</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('conta')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeSubTab === 'conta'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/5'
              }`}
            >
              <span>🔑 Sessão & JWT</span>
            </button>
          </div>

          {userPlan === 'aspirante' && onOpenPricing && (
            <button
              type="button"
              onClick={() => { onClose(); onOpenPricing(); }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-black text-xs font-black hover:opacity-95 transition-opacity shadow-sm"
            >
              <Crown className="w-3.5 h-3.5 fill-black" />
              <span>UPGRADE PRO</span>
            </button>
          )}
        </div>

        {/* Form with Flex Layout and Sticky Footer */}
        <form onSubmit={handleSave} className="flex flex-col flex-1 overflow-hidden">
          
          {/* Scrollable Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-800 dark:text-slate-200">
            {activeSubTab === 'animal' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BrainCircuit className="w-4 h-4 text-indigo-500" />
                    <span>Escolha o Arquétipo que Representa sua Jornada de Concurseiro:</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Cada animal guardião confere uma identidade cognitiva, foco estratégico e frase-guia personalizada no painel e nos simulados.
                  </p>
                </div>

                {/* Palco Cinematográfico Obsidian do Guardião */}
                <div
                  className="preserve-dark max-w-xl mx-auto rounded-[28px] bg-[#080C14] border border-white/15 p-4 sm:p-5 shadow-2xl space-y-4"
                  style={{ backgroundColor: '#080C14', color: '#FFFFFF' }}
                >
                  <GuardianCinematicStage
                    guardian={selectedAnimal}
                    isRecommended={selectedAnimal.id === 'gaviao'}
                    targetBanca={profile.targetBanca || 'Sua Banca'}
                  />

                  <GuardianThumbDock
                    selectedId={selectedAnimalId}
                    recommendedId="gaviao"
                    onSelect={(id) => setSelectedAnimalId(id)}
                  />
                </div>
              </div>
            )}

            {activeSubTab === 'progressao' && (
              <GuardianTacticalProgression
                metrics={metrics || INITIAL_METRICS}
                mistakes={mistakes}
                flashcards={flashcards}
                studentProfile={{ ...profile, guardianAnimalId: selectedAnimalId }}
                onNavigateTab={(tab) => {
                  onClose();
                  onNavigateTab?.(tab);
                }}
              />
            )}

          {activeSubTab === 'dados' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase block mb-1.5">
                    Nome Completo / Como quer ser chamado:
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Ex: Lucas Barbosa"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase block mb-1.5">
                    Nome de Guerra / Apelido no Ranking:
                  </label>
                  <input
                    type="text"
                    value={warName}
                    onChange={(e) => setWarName(e.target.value)}
                    placeholder="Ex: Agente Barbosa / Auditor 01"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase block mb-1.5">
                    Área / Carreira Alvo:
                  </label>
                  <select
                    value={targetCareer}
                    onChange={(e) => setTargetCareer(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value="policial">Policial (PF, PRF, PC, PM)</option>
                    <option value="fiscal">Fiscal (Receita, SEFAZ, ISS)</option>
                    <option value="tribunais">Tribunais & Judiciário</option>
                    <option value="administrativa">Administrativa & Gestão</option>
                    <option value="juridica">Carreiras Jurídicas (MP, DP, Magistratura)</option>
                    <option value="controle">Controle (TCU, TCE, CGE)</option>
                    <option value="outra">Outras Carreiras Públicas</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase block mb-1.5">
                    Meta Diária de Estudos:
                  </label>
                  <select
                    value={dailyHoursGoal}
                    onChange={(e) => setDailyHoursGoal(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value={2}>2 horas líquidas / dia</option>
                    <option value={3}>3 horas líquidas / dia (Padrão)</option>
                    <option value={4}>4 horas líquidas / dia</option>
                    <option value={6}>6 horas líquidas / dia (Intensivo)</option>
                    <option value={8}>8+ horas (Dedicação Exclusiva)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase block mb-1.5">
                    Tempo de Preparação:
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value="iniciante">Começando Agora (0 - 6 meses)</option>
                    <option value="intermediario">Construindo Base (6 meses - 2 anos)</option>
                    <option value="veterano">Veterano de Prova (2+ anos de estudo)</option>
                  </select>
                </div>
              </div>

              {/* Informative Plan Card */}
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-slate-800/80 border border-indigo-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Seu Status Atual</span>
                  <p className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span>Plano {userPlan.toUpperCase()} Ativo</span>
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                    {userPlan === 'aspirante'
                      ? '5 diagnósticos com IA/dia + gabaritos e leis ilimitados (Opção A).'
                      : userPlan === 'pro'
                      ? '100 diagnósticos/dia + 100 mensagens Copiloto + 3 discursivas/mês.'
                      : 'Diagnósticos e Copiloto ilimitados + 20 discursivas/mês.'}
                  </p>
                </div>
                {userPlan === 'aspirante' && onOpenPricing && (
                  <button
                    type="button"
                    onClick={() => { onClose(); onOpenPricing(); }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shrink-0"
                  >
                    Mudar de Plano
                  </button>
                )}
              </div>
            </div>
          )}

          {/* SubTab 3: Conta & Autenticação Google / Supabase */}
          {activeSubTab === 'conta' && (
            <div className="space-y-5 animate-fade-in">
              {/* Card Destaque: Login com Google */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50/80 via-indigo-50/40 to-white dark:from-blue-950/30 dark:via-slate-900/60 dark:to-slate-900 border border-blue-200/80 dark:border-blue-900/40 shadow-xs">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
                      <GoogleIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white">
                        Autenticação com Google
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Acesso em 1 clique sem necessidade de senhas.
                      </p>
                    </div>
                  </div>

                  {user && user.id !== 'usr_default_demo' && !user.email.includes('argus.app.br') && !user.email.includes('learningai.com.br') ? (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 text-[11px] font-bold flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Vinculado
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800 text-[11px] font-bold">
                      Modo Demonstração
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                  Conecte sua conta Google oficial para salvar e sincronizar seu Caderno de Erros, histórico de simulados, ofensiva diária e passaporte cognitivo em qualquer dispositivo (PC, tablet ou celular).
                </p>

                {user && user.id !== 'usr_default_demo' && !user.email.includes('argus.app.br') && !user.email.includes('learningai.com.br') ? (
                  <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {user.email}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-mono">
                      Google OAuth2
                    </span>
                  </div>
                ) : (
                  <div className="w-full">
                    <GoogleSignInButton
                      text="Fazer login com Google"
                      variant="standard"
                      size="md"
                      fullWidth
                      onSuccess={() => {
                        console.log('Iniciando redirecionamento para o Google OAuth...');
                      }}
                    />
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center mt-2">
                      🔒 Autenticação oficial segura criptografada via Supabase Auth & Google Cloud.
                    </p>
                  </div>
                )}
              </div>

              {/* Informações Técnicas de Sessão */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      Status da Sessão Atual
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Gerenciamento de sessão criptografada JWT.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 text-[11px] font-bold">
                    Sessão Ativa
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Email Autenticado</span>
                    <p className="font-mono font-semibold text-slate-800 dark:text-slate-200 mt-1 truncate">
                      {user?.email || 'aluno@argus.app.br'}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Identificador do Aluno</span>
                    <p className="font-mono text-slate-800 dark:text-slate-200 mt-1 truncate">
                      {user?.id || 'usr_default_demo'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Token JWT de Sessão</span>
                    <span className="text-[10px] text-indigo-500 font-semibold">Criptografia RSA / JWT</span>
                  </div>
                  <p className="font-mono text-[11px] text-slate-600 dark:text-slate-400 break-all bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                    {token ? `${token.slice(0, 45)}...` : 'jwt_mock_active_session_learning_ai'}
                  </p>
                </div>
              </div>

              {/* Botão de Logout */}
              <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-slate-800 dark:text-amber-300">Desconectar Dispositivo</p>
                  <p className="text-slate-600 dark:text-slate-400 text-[11px] mt-0.5">
                    Encerra a sessão atual e limpa os tokens de autenticação deste navegador.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    SupabaseService.signOut();
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shrink-0 transition-colors cursor-pointer"
                >
                  Sair da Conta
                </button>
              </div>
            </div>
          )}

          </div>

          {/* Sticky Footer Save Button */}
          <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-200/80 hover:bg-slate-300/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-black shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>Salvar Passaporte Cognitivo</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
