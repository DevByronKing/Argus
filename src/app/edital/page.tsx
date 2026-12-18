import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, DollarSign, Users } from 'lucide-react';
import { EDITAIS_CATALOG } from '@/lib/editaisCatalog';

export const metadata: Metadata = {
  title: 'Editais Organizados por Importância — Concursos 2026 e OAB',
  description:
    'Consulte gratuitamente os editais organizados por peso das matérias, salários, vagas e bancas examinadoras dos principais concursos públicos do Brasil.',
  alternates: {
    canonical: '/edital',
  },
};

export default function EditaisIndexPage() {
  const editais = Object.values(EDITAIS_CATALOG);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 font-sans">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <Link href="/" className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
            Argus
          </Link>
          <Link
            href="/?desafio=1"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <span>Testar 7 Questões Grátis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
            Catálogo Público de Editais 2026
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Editais organizados pelas matérias que mais valem pontos
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Selecione seu concurso abaixo para consultar gratuitamente o resumo do edital, pesos das disciplinas, perfil da banca e questões comentadas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {editais.map((item) => (
            <Link
              key={item.slug}
              href={`/edital/${item.slug}`}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-colors flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    Banca {item.banca}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">{item.institution}</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-700 dark:group-hover:text-indigo-400 transition-colors">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                    {item.salary}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-indigo-500" />
                    {item.vacancies} vagas
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {item.examDate}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-bold text-indigo-700 dark:text-indigo-400">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Ver edital</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
