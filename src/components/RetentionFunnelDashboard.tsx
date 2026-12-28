'use client';

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  Target, 
  Zap, 
  Award, 
  Clock, 
  CheckCircle2, 
  Flame, 
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Sparkles,
  BarChart2,
  PieChart as PieIcon,
  Activity
} from 'lucide-react';
import { analytics, CoreAnalyticsEvent, AnalyticsEventPayload } from '@/lib/analytics';

export const RetentionFunnelDashboard: React.FC = () => {
  const [eventCounts, setEventCounts] = useState<Record<CoreAnalyticsEvent, number>>({
    diagnosis_completed: 0,
    mascot_strategy_interacted: 0,
    daily_mission_completed: 0,
    flashcard_srs_reviewed: 0,
    paywall_checkout_started: 0,
    subscription_activated: 0,
  });

  const [recentEvents, setRecentEvents] = useState<AnalyticsEventPayload[]>([]);

  useEffect(() => {
    // Sincroniza com o serviço de analytics sem acumular valores mockados
    const liveCounts = analytics.getCounts();
    setEventCounts({
      diagnosis_completed: liveCounts.diagnosis_completed || 0,
      mascot_strategy_interacted: liveCounts.mascot_strategy_interacted || 0,
      daily_mission_completed: liveCounts.daily_mission_completed || 0,
      flashcard_srs_reviewed: liveCounts.flashcard_srs_reviewed || 0,
      paywall_checkout_started: liveCounts.paywall_checkout_started || 0,
      subscription_activated: liveCounts.subscription_activated || 0,
    });
    setRecentEvents(analytics.getEvents().slice(0, 8));

    const unsubscribe = analytics.subscribe((newEvent) => {
      setEventCounts(prev => {
        if (newEvent.event in prev) {
          return {
            ...prev,
            [newEvent.event]: ((prev as any)[newEvent.event] || 0) + 1,
          };
        }
        return prev;
      });
      setRecentEvents(prev => [newEvent, ...prev].slice(0, 8));
    });

    return unsubscribe;
  }, []);

  const topCount = eventCounts.diagnosis_completed;
  const computeStepPercent = (count: number, isFirst = false): string => {
    if (count <= 0) return '0%';
    if (isFirst) return '100%';
    if (topCount > 0) {
      return `${Math.min(100, Math.round((count / topCount) * 1000) / 10)}%`;
    }
    return '100%';
  };

  const funnelSteps = [
    {
      id: 'diagnosis_completed',
      label: '1. Ativação Core (Aha Moment)',
      desc: 'Concluiu o diagnóstico e viu o Termômetro da Nota de Corte',
      count: eventCounts.diagnosis_completed,
      percent: computeStepPercent(eventCounts.diagnosis_completed, true),
      color: 'from-cyan-500 to-blue-600',
      badgeColor: 'bg-cyan-50 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-500/30',
      insight: 'Usuários que chegam ao termômetro têm maior chance de retenção D7.',
    },
    {
      id: 'mascot_strategy_interacted',
      label: '2. Conexão Emocional & Mascote',
      desc: 'Interagiu com o Copiloto (Atena/Áquila/Fenrir/Apolo)',
      count: eventCounts.mascot_strategy_interacted,
      percent: computeStepPercent(eventCounts.mascot_strategy_interacted),
      color: 'from-blue-600 to-cyan-500',
      badgeColor: 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/30',
      insight: 'Acolhimento diário reduz a ansiedade de desistência pós-simulado.',
    },
    {
      id: 'daily_mission_completed',
      label: '3. Loop de Hábito Diário (D1 -> D7)',
      desc: 'Completou metas do dia e acumulou pontos de XP',
      count: eventCounts.daily_mission_completed,
      percent: computeStepPercent(eventCounts.daily_mission_completed),
      color: 'from-amber-500 to-orange-600',
      badgeColor: 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30',
      insight: 'Completar missões diárias incentiva o retorno consistente no dia seguinte.',
    },
    {
      id: 'flashcard_srs_reviewed',
      label: '4. Retenção Cognitiva (SRS Anki)',
      desc: 'Revisou cards no algoritmo de repetição espaçada',
      count: eventCounts.flashcard_srs_reviewed,
      percent: computeStepPercent(eventCounts.flashcard_srs_reviewed),
      color: 'from-emerald-500 to-teal-600',
      badgeColor: 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30',
      insight: 'Revisão ativa espaçada baseada na curva de Ebbinghaus.',
    },
    {
      id: 'subscription_activated',
      label: '5. Conversão B2C (PRO & Elite)',
      desc: 'Assinatura paga ativada (Passe R$ 97, PRO R$ 49/mês anual ou Elite)',
      count: eventCounts.subscription_activated,
      percent: computeStepPercent(eventCounts.subscription_activated),
      color: 'from-rose-500 to-pink-600',
      badgeColor: 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/30',
      insight: 'Aguardando eventos reais de assinatura para cálculo de conversão.',
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Banner de Métricas do Cohort Beta */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 p-5 rounded-2xl relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Cohort Retenção D7</span>
            <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500" />
          </div>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">0%</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">Sem coorte ativa</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Alunos ativos no 7º dia consecutivo</p>
        </div>

        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 p-5 rounded-2xl relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">PMF Score (Sean Ellis)</span>
            <Sparkles className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          </div>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">0%</span>
            <span className="text-xs text-indigo-500 dark:text-indigo-300 font-bold">Meta &gt; 40%</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">&quot;Ficaria muito desapontado sem o app&quot;</p>
        </div>

        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 p-5 rounded-2xl relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Net Promoter Score (NPS)</span>
            <Award className="w-4 h-4 text-amber-500 dark:text-amber-400" />
          </div>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-3xl font-black text-amber-500 dark:text-amber-400">0</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">Aguardando avaliações</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Baseado em 0 avaliações de usuários</p>
        </div>

        <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 p-5 rounded-2xl relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tempo Médio / Dia</span>
            <Clock className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-3xl font-black text-cyan-600 dark:text-cyan-400">0 min</span>
            <span className="text-xs text-cyan-600/80 dark:text-cyan-300 font-bold">Mobile + Web</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Sessões de alta intensidade cognitiva</p>
        </div>

      </div>

      {/* Funil Visual dos 5 Eventos Core de Retenção */}
      <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 rounded-[2rem] p-6 sm:p-10 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
          <div>
            <div className="flex items-center space-x-3">
              <span className="px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 text-xs font-black uppercase tracking-wider shadow-sm">
                Product Analytics B2C
              </span>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Funil de Ativação & Retenção do Concurseiro</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2">
              Os 5 Eventos Core de Retenção da Metodologia
            </h2>
          </div>

          <div className="flex items-center space-x-2 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-dark-bg px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm">
            <Activity className="w-4 h-4 text-emerald-500 dark:text-emerald-400 animate-pulse" />
            <span>Mapeamento em Tempo Real</span>
          </div>
        </div>

        {/* Etapas do Funil */}
        <div className="mt-8 space-y-5">
          {funnelSteps.map((step, idx) => (
            <div key={step.id} className="bg-white dark:bg-dark-surface/60 border border-slate-200 dark:border-white/10 rounded-2xl p-5 hover:border-indigo-300 dark:hover:border-slate-700 transition-all shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                <div className="space-y-1 md:max-w-md">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border shadow-sm ${step.badgeColor}`}>
                      Etapa {idx + 1}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {step.label}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {step.desc}
                  </p>
                </div>

                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{step.count}</span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-medium">ocorrências</span>
                  </div>

                  <div className="w-20 sm:w-24 text-right">
                    <span className="text-base sm:text-lg font-black text-indigo-600 dark:text-indigo-400">{step.percent}</span>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">conversão</span>
                  </div>
                </div>

              </div>

              {/* Barra de Progresso Visual */}
              <div className="mt-4 h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden border border-slate-200 dark:border-slate-800">
                <div 
                  className={`h-full bg-gradient-to-r ${step.color} rounded-full transition-all duration-1000`}
                  style={{ width: step.percent }}
                />
              </div>

              {/* Insight de Produto */}
              <div className="mt-4 flex items-center space-x-2 text-xs text-slate-700 dark:text-slate-300 bg-amber-50 dark:bg-amber-500/10 px-4 py-2.5 rounded-xl border border-amber-200 dark:border-amber-500/20">
                <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="text-[11px]"><strong className="text-amber-800 dark:text-amber-300 font-bold uppercase tracking-wider">Insight de PM:</strong> {step.insight}</span>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Feed de Eventos Recentes em Tempo Real */}
      <div className="glass-panel bg-white/70 dark:bg-dark-card/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 rounded-[2rem] p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center space-x-2">
            <BarChart2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Log de Disparos de Eventos Recentes
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">Últimas ações capturadas</span>
        </div>

        <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800/60">
          {recentEvents.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              Nenhum evento recente registrado nesta sessão. Interaja com o app para ver os disparos em tempo real!
            </div>
          ) : (
            recentEvents.map((e, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400" />
                  <span className="font-mono text-indigo-700 dark:text-indigo-300 font-bold">{e.event}</span>
                </div>
                <span className="text-slate-500 font-mono text-[11px]">
                  {e.timestamp ? new Date(e.timestamp).toLocaleTimeString() : 'agora'}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
