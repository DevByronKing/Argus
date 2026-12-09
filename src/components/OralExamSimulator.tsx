'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Scale,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Award,
  ChevronRight,
  MessageSquare,
  Crown,
} from 'lucide-react';
import { ExamNotice, StudentProfile, SubscriptionPlan } from '@/lib/types';
import {
  ORAL_EXAM_CAREERS,
  getPromptsByCareer,
  evaluateOralAnswerLocally,
  type OralExamCareerId,
  type OralExamEvaluation,
} from '@/lib/oralExamData';
import { HardPaywallGate } from './HardPaywallGate';
import { useAuthStore } from '@/store/useAuthStore';

interface OralExamSimulatorProps {
  selectedExam?: ExamNotice;
  studentProfile?: StudentProfile;
  userPlan?: SubscriptionPlan;
  onOpenPricing?: () => void;
  onSelectPlan?: (plan: SubscriptionPlan) => void;
  onGoHome?: () => void;
  showToast?: (msg: string) => void;
}

export const OralExamSimulator: React.FC<OralExamSimulatorProps> = ({
  selectedExam,
  userPlan = 'aspirante',
  onOpenPricing,
  onSelectPlan,
  onGoHome,
  showToast,
}) => {
  const [selectedCareer, setSelectedCareer] = useState<OralExamCareerId>('magistratura');
  const [promptIndex, setPromptIndex] = useState<number>(0);
  const [showFollowUp, setShowFollowUp] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const [isSpeakingPrompt, setIsSpeakingPrompt] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<OralExamEvaluation | null>(null);
  const [showModelAnswer, setShowModelAnswer] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  // Detectar carreira inicial aproximada a partir do edital selecionado
  useEffect(() => {
    if (!selectedExam) return;
    const text = `${selectedExam.title} ${selectedExam.role} ${selectedExam.institution}`.toLowerCase();
    if (text.includes('delegad') || text.includes('polic') || text.includes('pf') || text.includes('pc')) {
      setSelectedCareer('delegado');
    } else if (text.includes('ministério público') || text.includes('promotor') || text.includes('mpf')) {
      setSelectedCareer('ministerio_publico');
    } else if (text.includes('defensor')) {
      setSelectedCareer('defensoria');
    } else if (text.includes('diplom') || text.includes('cacd')) {
      setSelectedCareer('diplomacia');
    } else if (text.includes('cartór') || text.includes('notar') || text.includes('registr')) {
      setSelectedCareer('cartorios');
    }
  }, [selectedExam]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      setSpeechSupported(Boolean(SpeechRec));
    }
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const careerTrack =
    ORAL_EXAM_CAREERS.find((c) => c.id === selectedCareer) || ORAL_EXAM_CAREERS[0];
  const careerPrompts = getPromptsByCareer(selectedCareer);
  const currentPrompt = careerPrompts[promptIndex % careerPrompts.length] || careerPrompts[0];

  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const resetSessionForPrompt = () => {
    stopRecording();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingPrompt(false);
    setTranscript('');
    setElapsedSeconds(0);
    setIsTimerRunning(false);
    setEvaluation(null);
    setShowFollowUp(false);
    setShowModelAnswer(false);
    setErrorMsg(null);
  };

  const handleSelectCareer = (careerId: OralExamCareerId) => {
    setSelectedCareer(careerId);
    setPromptIndex(0);
    resetSessionForPrompt();
  };

  const handleNextPrompt = () => {
    setPromptIndex((prev) => (prev + 1) % careerPrompts.length);
    resetSessionForPrompt();
  };

  const handleToggleSpeakPrompt = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast?.('Síntese de voz não disponível neste navegador.');
      return;
    }
    if (isSpeakingPrompt) {
      window.speechSynthesis.cancel();
      setIsSpeakingPrompt(false);
      return;
    }
    window.speechSynthesis.cancel();
    const spoken = showFollowUp
      ? `${currentPrompt.question} Arguição complementar: ${currentPrompt.followUpPrompt}`
      : currentPrompt.question;
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeakingPrompt(false);
    utterance.onerror = () => setIsSpeakingPrompt(false);
    setIsSpeakingPrompt(true);
    window.speechSynthesis.speak(utterance);
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    setIsRecording(false);
    setIsTimerRunning(false);
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    if (typeof window === 'undefined') return;
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg('Ditados por microfone não suportados neste navegador. Digite sua sustentação oral no campo abaixo.');
      return;
    }

    setErrorMsg(null);
    try {
      const recognition = new SpeechRec();
      recognition.lang = 'pt-BR';
      recognition.continuous = true;
      recognition.interimResults = true;

      const baseText = transcript.trim() ? `${transcript.trim()} ` : '';
      let finalAccumulated = '';

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalAccumulated += `${piece.trim()} `;
          } else {
            interim += piece;
          }
        }
        setTranscript(`${baseText}${finalAccumulated}${interim}`.trimStart());
      };

      recognition.onerror = (event: any) => {
        if (event?.error === 'not-allowed') {
          setErrorMsg('Permissão de microfone negada. Libere o microfone no navegador ou digite sua sustentação.');
        }
        setIsRecording(false);
        setIsTimerRunning(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
      setIsTimerRunning(true);
    } catch {
      setErrorMsg('Não foi possível iniciar o microfone agora. Utilize a digitação manual abaixo.');
      setIsRecording(false);
    }
  };

  const handleEvaluateOralAnswer = async () => {
    stopRecording();
    setErrorMsg(null);

    if (transcript.trim().length < 20) {
      setErrorMsg('Grave sua fala ou digite ao menos uma resposta completa (mínimo 20 caracteres) antes de enviar à banca.');
      return;
    }

    setIsEvaluating(true);
    try {
      const token = useAuthStore.getState().token;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token && !token.startsWith('jwt_mock_')) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch('/api/oral-exam', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          promptId: currentPrompt.id,
          transcript: transcript.trim(),
          durationSeconds: Math.max(15, elapsedSeconds || 60),
        }),
      });

      const payload = await res.json().catch(() => null);
      if (res.ok && payload?.success && payload?.data) {
        setEvaluation(payload.data);
        showToast?.(`Arguição avaliada pela banca! Nota: ${payload.data.finalScore}/100`);
      } else {
        const localEval = evaluateOralAnswerLocally(
          currentPrompt,
          transcript.trim(),
          Math.max(15, elapsedSeconds || 60)
        );
        setEvaluation(localEval);
        showToast?.(`Avaliação concluída pelo espelho da banca (${localEval.finalScore}/100).`);
      }
    } catch {
      const localEval = evaluateOralAnswerLocally(
        currentPrompt,
        transcript.trim(),
        Math.max(15, elapsedSeconds || 60)
      );
      setEvaluation(localEval);
    } finally {
      setIsEvaluating(false);
    }
  };

  const wordCount = transcript.trim() ? transcript.trim().split(/\s+/).length : 0;

  return (
    <HardPaywallGate
      moduleTitle="Simulador Cognitivo de Prova Oral (Voz + Banca IA)"
      moduleSubtitle="Treine arguições reais para Magistratura, Ministério Público, Defensoria, Delegado, Diplomacia (CACD) e Cartórios com voz, cronômetro de banca e espelho de 4 critérios."
      badgeText="Módulo Carreiras Jurídicas & Estado"
      features={[
        '6 Trilhas com Fase Oral Real (Magistratura, MP, DPE, Delegado, CACD, Cartórios)',
        'Examinador com leitura da arguição em voz alta + arguição complementar',
        'Transcrição por microfone (pt-BR) ou modo escrito com cronômetro de banca',
        'Nota 0–100 com espelho em 4 critérios + dicas de oratória e resposta-modelo',
      ]}
      userPlan={userPlan}
      onSelectPlan={onSelectPlan}
      onOpenPricing={onOpenPricing}
      onGoHome={onGoHome}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-fadeIn">
        {/* Header Institucional do Simulador de Prova Oral */}
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-14 -top-14 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-wider">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Pré-Módulo Beta • Fase Oral</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-[11px] font-bold">
                  <Scale className="w-3.5 h-3.5" />
                  <span>6 Carreiras de Estado</span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                Simulador de Prova Oral &amp; Arguição de Banca
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Treine sustentação oral sob cronômetro com perguntas típicas de banca examinadora, arguição complementar e correção estruturada em 4 critérios oficiais.
              </p>
            </div>

            {userPlan !== 'black' && (
              <button
                type="button"
                onClick={() => onSelectPlan?.('black') || onOpenPricing?.()}
                className="shrink-0 min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Incluído no Black Vitalício</span>
              </button>
            )}
          </div>
        </div>

        {/* Seletor de Carreira com Prova Oral */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. Escolha a Carreira com Fase Oral
            </h2>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {careerTrack.organs} • {careerTrack.phaseNote}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {ORAL_EXAM_CAREERS.map((career) => {
              const active = career.id === selectedCareer;
              return (
                <button
                  key={career.id}
                  type="button"
                  onClick={() => handleSelectCareer(career.id)}
                  className={`min-h-[54px] px-3 py-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/25'
                      : 'bg-white dark:bg-dark-surface border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                  }`}
                >
                  <p className="text-xs font-black leading-tight">{career.shortName}</p>
                  <p
                    className={`text-[10px] mt-0.5 truncate ${
                      active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {career.organs}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sala de Arguição: Examinador + Resposta do Candidato */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Coluna Esquerda: Mesa da Banca Examinadora */}
          <div className="lg:col-span-5 bg-white dark:bg-dark-surface rounded-3xl border border-slate-200 dark:border-white/10 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/10">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                  {currentPrompt.examinerRole}
                </span>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  {currentPrompt.discipline}
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-black uppercase">
                {currentPrompt.difficulty}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 space-y-3">
              <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                &ldquo;{currentPrompt.question}&rdquo;
              </p>

              {showFollowUp && (
                <div className="pt-3 border-t border-slate-200 dark:border-white/10">
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 block mb-1">
                    Arguição Complementar da Banca:
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 leading-relaxed">
                    &ldquo;{currentPrompt.followUpPrompt}&rdquo;
                  </p>
                </div>
              )}
            </div>

            {/* Controles da Banca: Ouvir Voz, Arguição Complementar e Trocar Ponto */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleToggleSpeakPrompt}
                className={`min-h-[44px] flex-1 px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isSpeakingPrompt
                    ? 'bg-rose-600 text-white'
                    : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 hover:bg-indigo-100 dark:hover:bg-indigo-500/25'
                }`}
              >
                {isSpeakingPrompt ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isSpeakingPrompt ? 'Parar Leitura' : 'Ouvir Pergunta da Banca'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowFollowUp((prev) => !prev)}
                className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{showFollowUp ? 'Ocultar Réplica' : 'Simular Réplica'}</span>
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Ponto {(promptIndex % careerPrompts.length) + 1} de {careerPrompts.length} • Limite {formatTimer(currentPrompt.timeLimitSeconds)}
              </span>
              <button
                type="button"
                onClick={handleNextPrompt}
                className="inline-flex items-center gap-1 text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <span>Sortear Próximo Ponto</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Coluna Direita: Microfone + Transcrição + Avaliação */}
          <div className="lg:col-span-7 bg-white dark:bg-dark-surface rounded-3xl border border-slate-200 dark:border-white/10 p-6 shadow-sm space-y-5">
            {/* Barra de Cronômetro e Gravação de Voz */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-black border ${
                    elapsedSeconds > currentPrompt.timeLimitSeconds
                      ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-300 dark:border-rose-500/40'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-white/10'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {formatTimer(elapsedSeconds)} / {formatTimer(currentPrompt.timeLimitSeconds)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsTimerRunning((prev) => !prev)}
                  aria-label={isTimerRunning ? 'Pausar cronômetro' : 'Iniciar cronômetro'}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={resetSessionForPrompt}
                  aria-label="Reiniciar arguição"
                  className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleRecording}
                className={`min-h-[48px] px-5 py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  isRecording
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 animate-pulse'
                    : 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90'
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>
                  {isRecording
                    ? 'Encerrar Fala (Gravando...)'
                    : speechSupported
                    ? 'Responder por Voz (Microfone)'
                    : 'Microfone (Modo Texto Ativo)'}
                </span>
              </button>
            </div>

            {/* Campo de Transcrição / Sustentação */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="oral-exam-transcript"
                  className="text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  Sua Sustentação Oral (transcrição em tempo real ou digitação direta)
                </label>
                <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                  {wordCount} palavras
                </span>
              </div>
              <textarea
                id="oral-exam-transcript"
                rows={7}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Ex.: Excelência, inicialmente cumpre distinguir o Estado de Coisas Inconstitucional (ADPF 347) do diálogo institucional..."
                className="w-full rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 p-4 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
              />
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* CTA Primário (Von Restorff + Fitts >= 48px) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowModelAnswer((prev) => !prev)}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center justify-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>{showModelAnswer ? 'Ocultar Espelho da Banca' : 'Ver Espelho da Banca'}</span>
              </button>

              <button
                type="button"
                disabled={isEvaluating}
                onClick={handleEvaluateOralAnswer}
                className="min-h-[48px] px-7 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 disabled:opacity-50 text-white font-black text-xs sm:text-sm tracking-wide shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className={`w-4 h-4 ${isEvaluating ? 'animate-spin' : ''}`} />
                <span>{isEvaluating ? 'Banca Avaliando Sustentação...' : 'Submeter Arguição à Banca IA'}</span>
              </button>
            </div>

            {showModelAnswer && (
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/30 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                    Espelho Oficial de Referência
                  </span>
                  <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
                    {currentPrompt.legalBasis.join(' • ')}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {currentPrompt.modelAnswer}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Boletim de Avaliação da Banca Examinadora */}
        {evaluation && (
          <div className="bg-white dark:bg-dark-surface rounded-3xl border border-slate-200 dark:border-white/10 p-6 sm:p-8 shadow-lg space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    evaluation.passed
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span
                    className={`text-[11px] font-black uppercase tracking-wider ${
                      evaluation.passed
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {evaluation.passed ? 'Aprovado(a) na Arguição Oral' : 'Abaixo da Nota de Corte (60 pts)'}
                  </span>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    Parecer da Banca Examinadora
                  </h3>
                </div>
              </div>

              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-black text-indigo-600 dark:text-indigo-400">
                  {evaluation.finalScore}
                </span>
                <span className="text-sm font-bold text-slate-400">/ 100 pts</span>
              </div>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
              {evaluation.overallFeedback}
            </p>

            {/* 4 Critérios com Barra de Progresso */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {evaluation.criteria.map((c) => {
                const pct = Math.min(100, Math.round((c.score / Math.max(1, c.maxScore)) * 100));
                return (
                  <div
                    key={c.name}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs font-black">
                      <span className="text-slate-900 dark:text-white">{c.name}</span>
                      <span className="text-indigo-600 dark:text-indigo-400">
                        {c.score} / {c.maxScore}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{c.feedback}</p>
                  </div>
                );
              })}
            </div>

            {/* Pontos Cobertos vs Faltantes + Dicas de Oratória */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-500/30 space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Pontos Cobertos ({evaluation.matchedPoints.length})</span>
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {evaluation.matchedPoints.length > 0 ? (
                    evaluation.matchedPoints.map((pt) => (
                      <span
                        key={pt}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold border border-emerald-200 dark:border-emerald-500/30"
                      >
                        ✓ {pt}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">Nenhum instituto-chave identificado ainda.</span>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-500/30 space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Pontos para Reforçar ({evaluation.missedPoints.length})</span>
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {evaluation.missedPoints.length > 0 ? (
                    evaluation.missedPoints.map((pt) => (
                      <span
                        key={pt}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 text-[11px] font-bold border border-amber-200 dark:border-amber-500/30"
                      >
                        + {pt}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-emerald-600 font-bold">Espelho 100% coberto!</span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Ajustes de Oratória &amp; Postura para a Próxima Arguição
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                {evaluation.oratoryTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </HardPaywallGate>
  );
};
