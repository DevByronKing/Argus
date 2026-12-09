import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Cpu,
  Globe,
  Layers,
  Lock,
  Mail,
  Mic,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export const metadata: Metadata = {
  title: 'Argus Tecnologia Educacional — EdTech & Applied AI Startup',
  description:
    'Site institucional da Argus Tecnologia Educacional: EdTech brasileira de Engenharia Cognitiva e IA aplicada à preparação ativa para concursos públicos, OAB e carreiras de Estado.',
  alternates: {
    canonical: '/startup',
  },
  openGraph: {
    title: 'Argus Tecnologia Educacional — EdTech & Applied AI Startup',
    description:
      'Engenharia Cognitiva, diagnóstico de erros 0-clique, psicometria TRI e repetição espaçada SM-2 para exames de alta complexidade no Brasil.',
    type: 'website',
    locale: 'pt_BR',
  },
};

const ARCHITECTURE_PILLARS = [
  {
    icon: Brain,
    title: 'Pipeline Cognitivo 0-Clique',
    description:
      'Cruza nível de certeza do candidato (Alta, Média, Chute) × resultado real para desarmar pegadinhas semânticas, alimentar o Modo Revanche e gerar flashcards SM-2 automaticamente.',
  },
  {
    icon: Cpu,
    title: 'IA com Governança de Custo (L1/L2 Cache)',
    description:
      'Roteamento inteligente em modelos Google Gemini aliado a cache em memória (L1) e PostgreSQL (L2 ai_diagnostic_cache), garantindo margem bruta escalável por assinante.',
  },
  {
    icon: Smartphone,
    title: 'Ecossistema Web + Mobile Nativo',
    description:
      'Frontend em Next.js 16 + TypeScript sincronizado com aplicativo nativo React Native / Expo (iOS e Android) sobre o mesmo backend Supabase.',
  },
  {
    icon: ShieldCheck,
    title: 'Segurança Zero-Trust & Conformidade LGPD',
    description:
      'Row-Level Security (RLS) ativo em 13 tabelas PostgreSQL, Edge WAF, cookies assinados HMAC-SHA256, rate-limit distribuído e telemetria sem gravação invasiva de sessão.',
  },
];

const PRODUCT_MODULES = [
  {
    title: 'Edital Verticalizado 80/20',
    desc: 'Organização de editais por relevância histórica e ciclo diário adaptativo (Ciclo Meirelles).',
  },
  {
    title: 'Simulador & Psicometria TRI',
    desc: 'Decodificação de 8 arquétipos de distratores em 8 bancas nacionais (Cebraspe, FGV, FCC, Vunesp, Cesgranrio, IBFC, Instituto AOCP e Quadrix).',
  },
  {
    title: 'Estúdio de Discursivas & OAB',
    desc: 'Correção estruturada de redações e peças práticas com espelho por critérios e desvios linha a linha.',
  },
  {
    title: 'Simulador de Prova Oral (Beta)',
    desc: 'Arguição por voz e texto com espelho de banca para Magistratura, MP, Defensoria, Delegado, CACD e Cartórios.',
  },
];

const ROADMAP_STAGES = [
  {
    stage: 'Fase 1 • Produto & Infraestrutura',
    status: 'Concluído',
    statusClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    items: [
      'Plataforma Web (Next.js) e App Mobile (Expo/React Native) funcionais',
      'Pipeline cognitivo automático (Revanche + SM-2), Discursivas IA e Prova Oral Beta',
      'Checkout Pix/Cartão integrado (Asaas/Stripe) e segurança RLS/WAF auditada',
    ],
  },
  {
    stage: 'Fase 2 • Tração, Catálogo & Lojas',
    status: 'Em Execução (2026)',
    statusClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    items: [
      'Expansão contínua do banco oficial de provas no Supabase via pipeline CLI',
      'Publicação nativa na Apple App Store e Google Play Store',
      'Instrumentação completa de funil (GA4, GTM, PostHog e Meta Pixel) e validação paga',
    ],
  },
  {
    stage: 'Fase 3 • Aceleração & Escala B2C/B2B',
    status: 'Próximo Ciclo (2026–2027)',
    statusClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    items: [
      'Aceleração institucional, fomento à inovação e programas de créditos cloud/IA',
      'Personalização adaptativa por histórico real de acertos e retenção SM-2',
      'Canal B2B para mentorias independentes, cursos jurídicos e instituições de ensino',
    ],
  },
];

export default function StartupInstitutionalPage() {
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 selection:bg-indigo-500/30">
      {/* Navbar Institucional */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#070b14]/85 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/startup" className="flex items-center gap-2.5">
            <BrandLogo size={28} />
            <div className="leading-tight">
              <span className="font-black text-white tracking-tight block text-sm sm:text-base">
                Argus Tecnologia Educacional
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
                EdTech • Applied Cognitive AI
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-300">
            <a href="#tese" className="hover:text-white transition-colors">
              Tese &amp; Produto
            </a>
            <a href="#arquitetura" className="hover:text-white transition-colors">
              Arquitetura IA
            </a>
            <a href="#modelo" className="hover:text-white transition-colors">
              Modelo de Negócio
            </a>
            <a href="#roadmap" className="hover:text-white transition-colors">
              Roadmap
            </a>
            <a href="#contato" className="hover:text-white transition-colors">
              Contato &amp; Pitch
            </a>
          </nav>

          <Link
            href="/"
            className="min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black flex items-center gap-1.5 transition-all shadow-lg shadow-indigo-600/25"
          >
            <span>Abrir Produto</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-20">
        {/* 1. HERO INSTITUCIONAL */}
        <section className="relative rounded-[2.25rem] border border-white/10 bg-gradient-to-br from-slate-900/95 via-[#0c1326] to-indigo-950/70 p-8 sm:p-14 overflow-hidden shadow-2xl">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-4xl space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-black uppercase tracking-wider">
                <Rocket className="w-3.5 h-3.5" />
                <span>EdTech Brasileira • Early-Stage</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                <Globe className="w-3.5 h-3.5" />
                <span>Produto em Produção (Web + Mobile)</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08]">
              Engenharia Cognitiva e IA para{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-300">
                exames de alta complexidade.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
              A <strong>Argus Tecnologia Educacional</strong> desenvolve software de aprendizagem ativa para candidatos a concursos públicos, Exame da OAB e carreiras de Estado no Brasil — substituindo estudo passivo por diagnóstico cognitivo imediato, psicometria de bancas e repetição espaçada automatizada.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <Link
                href="/?tab=simulator"
                className="min-h-[52px] px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-black text-sm tracking-wide shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all"
              >
                <span>Testar Plataforma ao Vivo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="mailto:argus.education.tech@gmail.com?subject=Argus%20Startup%20%E2%80%94%20Acelera%C3%A7%C3%A3o%2C%20Investimento%20ou%20Parceria"
                className="min-h-[52px] px-7 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Mail className="w-4 h-4 text-cyan-400" />
                <span>Solicitar Pitch Deck / Contato</span>
              </a>
            </div>

            {/* Indicadores Técnicos Verificáveis (Sem Métricas Infladas) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/10">
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
                <p className="text-xl sm:text-2xl font-black text-white">1.125+ • 8 Bancas</p>
                <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                  Cebraspe, FGV, FCC, Vunesp, Cesgranrio, IBFC, AOCP e Quadrix
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
                <p className="text-xl sm:text-2xl font-black text-white">Web + Mobile</p>
                <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                  Next.js 16 + React Native / Expo
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
                <p className="text-xl sm:text-2xl font-black text-white">13 Tabelas RLS</p>
                <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                  PostgreSQL Supabase + Edge WAF
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
                <p className="text-xl sm:text-2xl font-black text-white">4 Fases</p>
                <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                  Objetiva, Discursiva, OAB e Prova Oral
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. TESE DE PRODUTO: PROBLEMA VS SOLUÇÃO */}
        <section id="tese" className="space-y-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-indigo-400">
              Tese &amp; Diferencial Competitivo
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Por que os candidatos travam nos 65% — e como o Argus fecha esse ciclo.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/10 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">O Problema Estrutural</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                O mercado tradicional vende volume passivo (PDFs extensos e videoaulas longas) e bancos estáticos de questões. O aluno erra sem saber se foi lacuna teórica, leitura apressada ou distrator da banca — e nunca revisa no momento exato do esquecimento.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-indigo-950/40 border border-indigo-500/30 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">Motor Cognitivo Argus</h3>
              <p className="text-sm text-slate-200 leading-relaxed">
                Cada questão respondida captura o <strong>nível de certeza</strong>. Erros de alta confiança e acertos no chute disparam automaticamente a anatomia da pegadinha, entram no <strong>Modo Revanche</strong> e geram <strong>Flashcards SM-2</strong> — com zero cliques manuais.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/10 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">Mercado &amp; Escala Multi-Exame</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                O ecossistema brasileiro de concursos públicos, Exame da OAB e carreiras jurídicas movimenta milhões de inscrições anuais. Nossa arquitetura suporta dezenas de editais e bancas simultaneamente com ingestão automatizada.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PRODUCT_MODULES.map((mod) => (
              <div
                key={mod.title}
                className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-1.5"
              >
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>{mod.title}</span>
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">{mod.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. ARQUITETURA TÉCNICA & GOVERNANÇA */}
        <section id="arquitetura" className="space-y-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-cyan-400">
              Engenharia &amp; Escalabilidade
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Construído para operar com alto desempenho e custo unitário controlado.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ARCHITECTURE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="p-6 rounded-3xl bg-white/[0.03] border border-white/10 flex items-start gap-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-400/20 text-indigo-300 flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-black text-white">{pillar.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{pillar.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. MODELO DE NEGÓCIO & UNIT ECONOMICS */}
        <section id="modelo" className="rounded-3xl bg-white/[0.03] border border-white/10 p-8 sm:p-10 space-y-6">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              Modelo de Receita
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              SaaS B2C com alta previsibilidade e expansão futura B2B
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Aquisição guiada por bateria diagnóstica personalizada de 7 questões na banca escolhida (custo marginal próximo de zero via cache L1/L2), convertendo em 4 faixas claras de monetização via Pix e Cartão:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-950/70 border border-orange-500/30 space-y-1">
              <p className="text-xs font-black uppercase text-orange-400">Passe Edital Único</p>
              <p className="text-2xl font-black text-white">R$ 97</p>
              <p className="text-xs text-slate-400">Pagamento único • 1 concurso (até 180 dias)</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-950/70 border border-indigo-500/40 space-y-1">
              <p className="text-xs font-black uppercase text-indigo-400">Plano PRO</p>
              <p className="text-2xl font-black text-white">R$ 49/mês</p>
              <p className="text-xs text-slate-400">Anual (R$ 588) ou R$ 99/mês • Todos os editais</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-950/70 border border-amber-500/30 space-y-1">
              <p className="text-xs font-black uppercase text-amber-400">ELITE VIP</p>
              <p className="text-2xl font-black text-white">R$ 89/mês</p>
              <p className="text-xs text-slate-400">Anual (R$ 1.068) • Psicometria TRI + Discursivas IA</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-950/70 border border-yellow-400/40 space-y-1">
              <p className="text-xs font-black uppercase text-yellow-300">BLACK Vitalício</p>
              <p className="text-2xl font-black text-white">R$ 1.497</p>
              <p className="text-xs text-slate-400">Acesso até a posse • Discursivas ilimitadas + Prova Oral</p>
            </div>
          </div>
        </section>

        {/* 5. ROADMAP DE EXECUÇÃO */}
        <section id="roadmap" className="space-y-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-emerald-400">
              Roadmap &amp; Marcos Técnicos
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Execução orientada a produto real, retenção e eficiência de capital.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {ROADMAP_STAGES.map((phase) => (
              <div
                key={phase.stage}
                className="p-6 rounded-3xl bg-white/[0.03] border border-white/10 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-base font-black text-white">{phase.stage}</h3>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${phase.statusClass}`}
                  >
                    {phase.status}
                  </span>
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                  {phase.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 6. CONTATO INSTITUCIONAL PARA ACELERADORAS, INVESTIDORES & PARCEIROS */}
        <section
          id="contato"
          className="rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/30 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
        >
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-cyan-400">
              <Layers className="w-4 h-4" />
              <span>Aceleração, Créditos Cloud &amp; Parcerias</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Fale com a equipe fundadora da Argus Tecnologia Educacional
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Disponibilizamos acesso demonstrativo para comitês de avaliação de aceleradoras, programas de fomento, programas de startups de nuvem (Google, AWS, Microsoft) e parceiros institucionais.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300 font-semibold">
              <span className="flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-indigo-400" />
                argus.education.tech@gmail.com
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-emerald-400" />
                LGPD Compliant • São Paulo, Brasil
              </span>
              <a
                href="https://instagram.com/argus_edu"
                target="_blank"
                rel="noreferrer"
                className="text-pink-400 hover:underline font-bold"
              >
                Instagram: @argus_edu
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <a
              href="mailto:argus.education.tech@gmail.com?subject=Contato%20Institucional%20%E2%80%94%20Argus%20Startup"
              className="min-h-[48px] px-7 py-3 rounded-2xl bg-white text-slate-950 hover:bg-slate-100 font-black text-sm flex items-center justify-center gap-2 transition-all"
            >
              <Mail className="w-4 h-4" />
              <span>Enviar E-mail Institucional</span>
            </a>
            <Link
              href="/"
              className="min-h-[48px] px-7 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all"
            >
              <Mic className="w-4 h-4 text-amber-400" />
              <span>Explorar a Plataforma Argus</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="font-bold text-slate-200">
            ARGUS TECNOLOGIA EDUCACIONAL LTDA. • CNPJ nº 52.040.000/0001-98
          </p>
          <p>Av. Paulista, 1374, Bela Vista, São Paulo - SP • CEP 01310-100</p>
        </div>
        <div className="flex items-center gap-4 font-semibold">
          <Link href="/" className="hover:text-white transition-colors">
            Plataforma
          </Link>
          <Link href="/termos" className="hover:text-white transition-colors">
            Termos de Uso
          </Link>
          <Link href="/privacidade" className="hover:text-white transition-colors">
            Privacidade (LGPD)
          </Link>
          <a
            href="https://instagram.com/argus_edu"
            target="_blank"
            rel="noreferrer"
            className="text-pink-400 hover:underline"
          >
            @argus_edu
          </a>
        </div>
      </footer>
    </div>
  );
}
