import { describe, it, expect } from 'vitest';
import { detectOffTopicOrGarbageEssay } from '@/lib/discursiveAntiFraud';
import { buildFallbackDiscursiveEvaluation } from '@/components/discursive/DiscursiveEvaluationReport';
import { MOCK_DISCURSIVE_PROMPTS, INITIAL_EXAMS } from '@/lib/mockData';
import { generateDynamicSchedule } from '@/lib/studyCycleUtils';
import { EXPANDED_VADE_MECUM_ARTICLES } from '@/lib/vadeMecumOabAndCodes';
import { BRAZIL_STATES_GEO, inferUfAndRegionFromText } from '@/lib/brazilStatesGeo';

describe('QA Interativo do Usuário — Blindagem Pedagógica, Mapa 27 UFs, Ciclo 7 Dias & Anti-Alucinação', () => {
  it('1. zera imediatamente (0.0/100) textos sem nexo / e-mails do Instagram colados na redação, sem jamais inventar citações inexistentes', () => {
    const instagramSpam = `olá
Novas pessoas para descobrir
Contas sugeridas com base nos seus interesses: davidtrachselsaas, andrewsandstrom.digital e outras 4 pessoas.
Abrir o Instagram
Sugestões para você Ver tudo
Esta mensagem foi enviada para argus.education.tech@gmail.com. Se não quiser receber esses emails do Instagram no futuro, cancele o recebimento.
Meta Platforms, Inc., Attention: Community Support, 1 Meta Way, Menlo Park, CA 94025`;

    const prompt = MOCK_DISCURSIVE_PROMPTS[0];
    const guardResult = detectOffTopicOrGarbageEssay({
      essayText: instagramSpam,
      promptTitle: prompt.title,
      motivatingText: prompt.motivatingText,
      mandatoryTopics: prompt.mandatoryTopics,
      banca: prompt.banca,
      totalLinesUsed: 12,
    });

    expect(guardResult).not.toBeNull();
    expect(guardResult?.finalScore).toBe(0);
    expect(guardResult?.passed).toBe(false);

    const fallbackResult = buildFallbackDiscursiveEvaluation(prompt, 12, instagramSpam);
    expect(fallbackResult.finalScore).toBe(0);
    expect(fallbackResult.passed).toBe(false);
    expect(JSON.stringify(fallbackResult)).not.toContain('demonstração cabal');
  });

  it('2. gera cronograma completo de 7 dias com datas reais do calendário e diferencia as 4 metodologias', () => {
    const exam = INITIAL_EXAMS[0];
    const refDate = new Date(2026, 11, 21); // 21 Dez 2026
    const week1 = generateDynamicSchedule(exam, 4, 'Direito Constitucional', 'ciclo_meirelles', 1, ['Direito Administrativo'], refDate);
    const week2 = generateDynamicSchedule(exam, 4, 'Direito Constitucional', 'ebbinghaus_srs', 2, ['Direito Administrativo'], refDate);

    expect(week1).toHaveLength(7);
    expect(week1[0].dateStr).toBe('21 Dez 2026');
    expect(week1[6].dateStr).toBe('27 Dez 2026');
    expect(week2[0].dateStr).toBe('28 Dez 2026');
    expect(week2[0].blocks[0].method).toContain('SM-2');
  });

  it('3. contém todas as 27 Unidades Federativas no Atlas Interativo do Brasil e infere UF/região de órgãos estaduais', () => {
    expect(BRAZIL_STATES_GEO).toHaveLength(27);
    const ufs = new Set(BRAZIL_STATES_GEO.map((s) => s.uf));
    expect(ufs.has('SP')).toBe(true);
    expect(ufs.has('DF')).toBe(true);
    expect(ufs.has('AM')).toBe(true);
    expect(ufs.has('RS')).toBe(true);
    expect(ufs.has('BA')).toBe(true);

    expect(inferUfAndRegionFromText('Saneago confirma novo concurso')).toEqual({
      stateCode: 'GO',
      region: 'Centro-Oeste',
      scope: 'Estadual',
    });
    expect(inferUfAndRegionFromText('TJ-SP Escrevente Técnico Judiciário')).toEqual({
      stateCode: 'SP',
      region: 'Sudeste',
      scope: 'Estadual',
    });
  });

  it('4. expande o Vade Mecum com Estatuto da OAB (Lei 8.906/94), CPC, CC, CP, CPP, CTN, CLT e Lei 9.784/99 Art. 54', () => {
    const diplomas = new Set(EXPANDED_VADE_MECUM_ARTICLES.map((a) => a.diploma));
    expect(diplomas.has('Lei 8.906/94 (Estatuto OAB)')).toBe(true);
    expect(diplomas.has('Código de Processo Civil (CPC)')).toBe(true);
    expect(diplomas.has('Código Civil (CC)')).toBe(true);
    expect(diplomas.has('Código Penal (CP)')).toBe(true);
    expect(diplomas.has('Código de Processo Penal (CPP)')).toBe(true);
    expect(diplomas.has('Código Tributário Nacional (CTN)')).toBe(true);
    expect(diplomas.has('CLT (Direito do Trabalho)')).toBe(true);
    expect(diplomas.has('Lei 9.784/99 (Processo Adm.)')).toBe(true);
  });
});
