'use client';

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  RotateCcw, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Zap, 
  BrainCircuit, 
  Calendar, 
  ChevronRight, 
  Flame, 
  Plus, 
  Play, 
  RefreshCw,
  Sliders,
  Printer
} from 'lucide-react';
import { ExamNotice, StudyMethodology, DailyScheduleItem, StudentProfile, SubscriptionPlan } from '@/lib/types';
import { HardPaywallGate } from './HardPaywallGate';

interface StudyCycleManagerProps {
  selectedExam: ExamNotice;
  onGoToSimulator: (subjectId?: string) => void;
  studentProfile?: StudentProfile;
  userPlan?: SubscriptionPlan;
  onOpenPricing?: () => void;
  onSelectPlan?: (plan: SubscriptionPlan) => void;
  onGoHome?: () => void;
}

import { generateDynamicSchedule } from '@/lib/studyCycleUtils';
export { generateDynamicSchedule };

export const StudyCycleManager: React.FC<StudyCycleManagerProps> = ({
  selectedExam,
  onGoToSimulator,
  studentProfile,
  userPlan = 'aspirante',
  onOpenPricing,
  onSelectPlan,
  onGoHome
}) => {
  const [methodology, setMethodology] = useState<StudyMethodology>('ciclo_meirelles');
  const [dailyHours, setDailyHours] = useState(studentProfile?.dailyHoursGoal || 3.5);
  const [isRebalancing, setIsRebalancing] = useState(false);
  const [rebalanceMessage, setRebalanceMessage] = useState<string | null>(null);
  const [currentWeek, setCurrentWeek] = useState(1);

  const [schedule, setSchedule] = useState<DailyScheduleItem[]>(() =>
    generateDynamicSchedule(
      selectedExam,
      studentProfile?.dailyHoursGoal || dailyHours,
      studentProfile?.weakSubject,
      methodology,
      currentWeek,
      studentProfile?.focusSubjects
    )
  );

  // Recalcular ciclo de 7 dias sempre que concurso, perfil, horas, metodologia ou semana mudar
  useEffect(() => {
    if (selectedExam) {
      setSchedule(
        generateDynamicSchedule(
          selectedExam,
          dailyHours,
          studentProfile?.weakSubject,
          methodology,
          currentWeek,
          studentProfile?.focusSubjects
        )
      );
    }
  }, [
    selectedExam,
    studentProfile?.weakSubject,
    studentProfile?.focusSubjects,
    dailyHours,
    methodology,
    currentWeek,
  ]);

  const toggleBlockStatus = (dayId: string, blockId: string) => {
    setSchedule((prev) =>
      prev.map((day) => {
        if (day.id !== dayId) return day;
        return {
          ...day,
          blocks: day.blocks.map((block) => {
            if (block.id !== blockId) return block;
            const newStatus = block.status === 'concluido' ? 'pendente' : 'concluido';
            return {
              ...block,
              status: newStatus,
              completedQuestions: newStatus === 'concluido' ? block.questionsTarget : 0
            };
          })
        };
      })
    );
  };

  const handleAutoRebalance = () => {
    setIsRebalancing(true);
    setRebalanceMessage(null);

    setTimeout(() => {
      setSchedule(
        generateDynamicSchedule(
          selectedExam,
          dailyHours,
          studentProfile?.weakSubject,
          methodology,
          currentWeek,
          studentProfile?.focusSubjects
        )
      );
      setIsRebalancing(false);
      setRebalanceMessage(
        `✓ Ciclo de estudos recalibrado para "${selectedExam.title}"! As disciplinas de maior peso da banca ${selectedExam.banca} foram redistribuídas para otimizar sua retenção.`
      );
    }, 800);
  };

  const handlePrintCycle = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const totalTodayBlocks = schedule[0]?.blocks.length || 0;
  const completedTodayBlocks = schedule[0]?.blocks.filter((b) => b.status === 'concluido').length || 0;
  const todayProgressPercentage = totalTodayBlocks > 0 ? Math.round((completedTodayBlocks / totalTodayBlocks) * 100) : 0;

  return (
    <HardPaywallGate
      moduleTitle="Plano de Estudos Diário"
      moduleSubtitle="Tenha seu cronograma semanal calculado automaticamente de acordo com as horas que você tem disponíveis e as matérias de maior peso do seu edital."
      features={[
        'Distribuição diária automática pelo peso real das matérias',
        'Priorização dos seus focos e pontos fracos',
        'Recálculo automático conforme seu desempenho nos treinos',
        'Impressão e acompanhamento diário de metas',
      ]}
      userPlan={userPlan}
      onOpenPricing={onOpenPricing}
      onSelectPlan={onSelectPlan}
      onGoHome={onGoHome}
    >
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-300 dark:border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
              Metodologia de Alta Performance
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Edital: <strong className="text-slate-700 dark:text-slate-200">{selectedExam?.title || 'INSS'}</strong>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
            Ciclo de Estudos Adaptativo (Meirelles 2.0)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Balanceamento adaptativo de carga horária baseado no peso do edital e nos seus pontos cegos diagnosticados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handlePrintCycle}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs transition-all shadow-md active:scale-95"
            title="Imprimir ciclo de estudos ou salvar em PDF para estudo analógico com checklists"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir Ciclo / PDF</span>
          </button>

          <button
            onClick={handleAutoRebalance}
            disabled={isRebalancing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-dark-surface hover:bg-slate-50 dark:hover:bg-dark-hover border border-indigo-500/40 text-indigo-300 hover:text-slate-900 dark:text-white font-bold text-xs transition-all shadow-md"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRebalancing ? 'animate-spin' : ''}`} />
            <span>Recalibrar Ciclo por Imprevistos</span>
          </button>
        </div>
      </div>

      {/* Banner Tático do Guardião no Ciclo */}
      {studentProfile && (
        <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-emerald-900/30 via-teal-900/20 to-blue-900/30 border border-emerald-500/20 flex flex-wrap items-center justify-between gap-4 text-xs backdrop-blur-sm shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📅</span>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900 dark:text-white">
                  Ciclo Calibrado para {studentProfile.warName || studentProfile.name}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {studentProfile.dailyHoursGoal || dailyHours}h Diárias
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 mt-0.5">
                Alvo: <strong className="text-emerald-600 dark:text-emerald-400">{studentProfile.targetExamTitle || selectedExam?.title}</strong> | Prioridade de blindagem: <strong className="text-rose-500 dark:text-rose-400">{studentProfile.weakSubject || 'Direito Administrativo'}</strong>
              </p>
            </div>
          </div>
          {studentProfile.weakSubject && (
            <button
              onClick={() => onGoToSimulator(studentProfile.weakSubject)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shadow-md shadow-rose-600/20 active:scale-95 transition-all cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              <span>Treinar {studentProfile.weakSubject} na Arena</span>
            </button>
          )}
        </div>
      )}

      {/* Auto-rebalance Success Alert */}
      {rebalanceMessage && (
        <div className="mt-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between animate-fadeIn shadow-sm">
          <span>{rebalanceMessage}</span>
          <button onClick={() => setRebalanceMessage(null)} className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-200 transition-colors">✕</button>
        </div>
      )}

      {/* Methodology Selector Cards */}
      <div className="mt-8">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
          Selecione a Metodologia de Estudo:
        </label>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Option 1 */}
          <div
            onClick={() => setMethodology('ciclo_meirelles')}
            className={`p-4 rounded-2xl cursor-pointer transition-all border ${
              methodology === 'ciclo_meirelles'
                ? 'bg-indigo-50 dark:bg-indigo-500/20 border-indigo-400 dark:border-indigo-500 shadow-md ring-1 ring-indigo-400'
                : 'bg-white dark:bg-dark-surface border-slate-200 dark:border-white/5 hover:border-indigo-300 dark:hover:border-slate-600 hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`font-bold text-sm ${methodology === 'ciclo_meirelles' ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-300'}`}>Ciclo de Meirelles</span>
              {methodology === 'ciclo_meirelles' && <CheckCircle2 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />}
            </div>
            <p className={`text-xs leading-relaxed ${methodology === 'ciclo_meirelles' ? 'text-indigo-600/80 dark:text-indigo-300/80' : 'text-slate-500 dark:text-slate-400'}`}>
              Intercalação contínua de disciplinas com blocos proporcionais ao peso e relevância no edital.
            </p>
          </div>

          {/* Option 2 */}
          <div
            onClick={() => setMethodology('ebbinghaus_srs')}
            className={`p-4 rounded-2xl cursor-pointer transition-all border ${
              methodology === 'ebbinghaus_srs'
                ? 'bg-indigo-50 dark:bg-indigo-500/20 border-indigo-400 dark:border-indigo-500 shadow-md ring-1 ring-indigo-400'
                : 'bg-white dark:bg-dark-surface border-slate-200 dark:border-white/5 hover:border-indigo-300 dark:hover:border-slate-600 hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`font-bold text-sm ${methodology === 'ebbinghaus_srs' ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-300'}`}>Curva de Ebbinghaus (SRS)</span>
              {methodology === 'ebbinghaus_srs' && <CheckCircle2 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />}
            </div>
            <p className={`text-xs leading-relaxed ${methodology === 'ebbinghaus_srs' ? 'text-indigo-600/80 dark:text-indigo-300/80' : 'text-slate-500 dark:text-slate-400'}`}>
              Revisões periódicas programadas (24h, 7d, 15d, 30d) para consolidação definitiva na memória de longo prazo.
            </p>
          </div>

          {/* Option 3 */}
          <div
            onClick={() => setMethodology('estudo_reverso')}
            className={`p-4 rounded-2xl cursor-pointer transition-all border ${
              methodology === 'estudo_reverso'
                ? 'bg-indigo-50 dark:bg-indigo-500/20 border-indigo-400 dark:border-indigo-500 shadow-md ring-1 ring-indigo-400'
                : 'bg-white dark:bg-dark-surface border-slate-200 dark:border-white/5 hover:border-indigo-300 dark:hover:border-slate-600 hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`font-bold text-sm ${methodology === 'estudo_reverso' ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-300'}`}>Estudo Reverso</span>
              {methodology === 'estudo_reverso' && <CheckCircle2 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />}
            </div>
            <p className={`text-xs leading-relaxed ${methodology === 'estudo_reverso' ? 'text-indigo-600/80 dark:text-indigo-300/80' : 'text-slate-500 dark:text-slate-400'}`}>
              Prática guiada por questões da banca → Diagnóstico das falhas → Teoria focada na raiz do erro.
            </p>
          </div>

          {/* Option 4 */}
          <div
            onClick={() => setMethodology('pomodoro_pro')}
            className={`p-4 rounded-2xl cursor-pointer transition-all border ${
              methodology === 'pomodoro_pro'
                ? 'bg-indigo-50 dark:bg-indigo-500/20 border-indigo-400 dark:border-indigo-500 shadow-md ring-1 ring-indigo-400'
                : 'bg-white dark:bg-dark-surface border-slate-200 dark:border-white/5 hover:border-indigo-300 dark:hover:border-slate-600 hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`font-bold text-sm ${methodology === 'pomodoro_pro' ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-300'}`}>Pomodoro Estruturado (50/10)</span>
              {methodology === 'pomodoro_pro' && <CheckCircle2 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />}
            </div>
            <p className={`text-xs leading-relaxed ${methodology === 'pomodoro_pro' ? 'text-indigo-600/80 dark:text-indigo-300/80' : 'text-slate-500 dark:text-slate-400'}`}>
              Sessões de 50 minutos de concentração profunda seguidas de 10 minutos para consolidação neural.
            </p>
          </div>

        </div>
      </div>

      {/* Daily Target & Progress Tracker */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md p-6 rounded-3xl border border-slate-200/80 dark:border-white/10 lg:col-span-2 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Progresso da Meta de Hoje</span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                {completedTodayBlocks} de {totalTodayBlocks} Blocos Concluídos ({todayProgressPercentage}%)
              </h3>
            </div>
            <span className="text-2xl font-black text-indigo-400">{todayProgressPercentage}%</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full transition-all duration-500"
              style={{ width: `${todayProgressPercentage}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Tempo planejado hoje:{' '}
              <strong>
                {Math.floor((schedule[0]?.blocks.reduce((acc, b) => acc + b.durationMinutes, 0) || 0) / 60)}h{' '}
                {String((schedule[0]?.blocks.reduce((acc, b) => acc + b.durationMinutes, 0) || 0) % 60).padStart(2, '0')}min
              </strong>
            </span>
            <span>
              Meta de questões hoje:{' '}
              <strong>
                {schedule[0]?.blocks.reduce((acc, b) => acc + b.questionsTarget, 0) || 0} questões
              </strong>
            </span>
          </div>
        </div>

        {/* Daily Hours Slider Configuration */}
        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md p-6 rounded-3xl border border-slate-200/80 dark:border-white/10 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Disponibilidade Diária</span>
              <span className="text-sm font-black text-indigo-400">{dailyHours} horas/dia</span>
            </div>
            <input
              type="range"
              min="1"
              max="8"
              step="0.5"
              value={dailyHours}
              onChange={(e) => setDailyHours(parseFloat(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>1h (Trabalho pesado)</span>
              <span>4h (Média)</span>
              <span>8h (Tempo integral)</span>
            </div>
          </div>

          <button
            onClick={() => onGoToSimulator()}
            className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-md glow-brand"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Iniciar Bloco no Simulador de Questões</span>
          </button>
        </div>

      </div>

      {/* Schedule Days Timeline */}
      <div className="mt-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-500 dark:text-blue-400" />
            <span>Cronograma Dinâmico por Blocos</span>
          </h3>

          {/* Week Selector */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {[1, 2, 3, 4].map(week => (
              <button
                key={week}
                onClick={() => setCurrentWeek(week)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  currentWeek === week 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' 
                    : 'bg-white dark:bg-dark-surface text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white border border-slate-200 dark:border-white/5'
                }`}
              >
                Semana {week}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {schedule.map((day, dayIndex) => (
            <div key={day.id} className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-white/10 p-5 flex flex-col justify-between shadow-sm">
              
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-300 dark:border-white/10 mb-4">
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">{day.dayOfWeek}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{day.dateStr}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    {day.blocks.length} Blocos
                  </span>
                </div>

                {/* Blocks in this Day */}
                <div className="space-y-3">
                  {day.blocks.map((block) => (
                    <div
                      key={block.id}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        block.status === 'concluido'
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                          : 'bg-white dark:bg-dark-surface/80 border-slate-200 dark:border-white/5 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${block.status === 'concluido' ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-500 dark:text-indigo-400'}`}>
                            {block.subjectName}
                          </span>
                          <h5 className={`text-xs font-bold mt-0.5 ${block.status === 'concluido' ? 'text-emerald-700 dark:text-emerald-300 line-through' : 'text-slate-900 dark:text-white'}`}>
                            {block.topicName}
                          </h5>
                        </div>

                        <button
                          onClick={() => toggleBlockStatus(day.id, block.id)}
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            block.status === 'concluido'
                              ? 'bg-emerald-500 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-700 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-500" />
                          {block.durationMinutes} min
                        </span>
                        <span className="text-slate-600 dark:text-slate-300 font-medium">
                          {block.method}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 text-center">
                <button
                  onClick={() => onGoToSimulator()}
                  className="w-full py-2 rounded-xl bg-white dark:bg-dark-card hover:bg-slate-50 dark:hover:bg-dark-hover border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                >
                  <span>Resolver Questões deste Dia</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>

    </div>
    </HardPaywallGate>
  );
};
