import { BrazilRegion } from './types';
export { BRAZIL_STATES_GEO, type BrazilStateGeo } from './brazilStatesMapPaths';

export const REGION_COLORS: Record<BrazilRegion, { fill: string; active: string; text: string; badge: string }> = {
  Norte: { fill: '#10B981', active: '#059669', text: 'text-emerald-600 dark:text-emerald-400', badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' },
  Nordeste: { fill: '#F59E0B', active: '#D97706', text: 'text-amber-600 dark:text-amber-400', badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30' },
  'Centro-Oeste': { fill: '#06B6D4', active: '#0891B2', text: 'text-cyan-600 dark:text-cyan-400', badge: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30' },
  Sudeste: { fill: '#3B82F6', active: '#2563EB', text: 'text-blue-600 dark:text-blue-400', badge: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30' },
  Sul: { fill: '#8B5CF6', active: '#7C3AED', text: 'text-violet-600 dark:text-violet-400', badge: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30' },
  Nacional: { fill: '#6366F1', active: '#4F46E5', text: 'text-indigo-600 dark:text-indigo-400', badge: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30' },
};

const STATE_KEYWORDS: Array<{ uf: string; region: BrazilRegion; regex: RegExp }> = [
  { uf: 'SP', region: 'Sudeste', regex: /\b(tj-?sp|sefaz-?sp|pc-?sp|pm-?sp|tce-?sp|mp-?sp|sabesp|alesp|s[aã]o paulo|campinas|guarulhos|-sp)\b/i },
  { uf: 'RJ', region: 'Sudeste', regex: /\b(tj-?rj|sefaz-?rj|pc-?rj|pm-?rj|tce-?rj|mp-?rj|alerj|rio de janeiro|-rj)\b/i },
  { uf: 'MG', region: 'Sudeste', regex: /\b(tj-?mg|sefaz-?mg|pc-?mg|pm-?mg|tce-?mg|mp-?mg|cemig|copasa|minas gerais|belo horizonte|-mg)\b/i },
  { uf: 'ES', region: 'Sudeste', regex: /\b(tj-?es|sefaz-?es|pc-?es|pm-?es|esp[ií]rito santo|vit[oó]ria|-es)\b/i },
  { uf: 'DF', region: 'Centro-Oeste', regex: /\b(cldf|pc-?df|pm-?df|sedf|tjdft|tcdf|gdf|bras[ií]lia|distrito federal|-df)\b/i },
  { uf: 'GO', region: 'Centro-Oeste', regex: /\b(saneago|tj-?go|sefaz-?go|pc-?go|pm-?go|goi[aá]s|goi[aâ]nia|-go)\b/i },
  { uf: 'MT', region: 'Centro-Oeste', regex: /\b(tj-?mt|sefaz-?mt|pc-?mt|pm-?mt|mato grosso(?! do sul)|cuiab[aá]|-mt)\b/i },
  { uf: 'MS', region: 'Centro-Oeste', regex: /\b(tj-?ms|sefaz-?ms|pc-?ms|pm-?ms|mato grosso do sul|campo grande|-ms)\b/i },
  { uf: 'PR', region: 'Sul', regex: /\b(tj-?pr|sefaz-?pr|pc-?pr|pm-?pr|sanepar|copel|paran[aá]|curitiba|-pr)\b/i },
  { uf: 'SC', region: 'Sul', regex: /\b(tj-?sc|sefaz-?sc|pc-?sc|pm-?sc|casan|celesc|santa catarina|florian[oó]polis|-sc)\b/i },
  { uf: 'RS', region: 'Sul', regex: /\b(tj-?rs|sefaz-?rs|pc-?rs|bm-?rs|banrisul|corsan|rio grande do sul|porto alegre|-rs)\b/i },
  { uf: 'BA', region: 'Nordeste', regex: /\b(tj-?ba|sefaz-?ba|pc-?ba|pm-?ba|embasa|bahia|salvador|-ba)\b/i },
  { uf: 'PE', region: 'Nordeste', regex: /\b(tj-?pe|sefaz-?pe|pc-?pe|pm-?pe|compesa|pernambuco|recife|-pe)\b/i },
  { uf: 'CE', region: 'Nordeste', regex: /\b(tj-?ce|sefaz-?ce|pc-?ce|pm-?ce|cagece|cear[aá]|fortaleza|-ce)\b/i },
  { uf: 'MA', region: 'Nordeste', regex: /\b(tj-?ma|sefaz-?ma|pc-?ma|pm-?ma|maranh[aã]o|s[aã]o lu[ií]s|-ma)\b/i },
  { uf: 'PB', region: 'Nordeste', regex: /\b(tj-?pb|sefaz-?pb|pc-?pb|pm-?pb|para[ií]ba|jo[aã]o pessoa|-pb)\b/i },
  { uf: 'RN', region: 'Nordeste', regex: /\b(tj-?rn|sefaz-?rn|pc-?rn|pm-?rn|rio grande do norte|natal|-rn)\b/i },
  { uf: 'AL', region: 'Nordeste', regex: /\b(tj-?al|sefaz-?al|pc-?al|pm-?al|alagoas|macei[oó]|-al)\b/i },
  { uf: 'PI', region: 'Nordeste', regex: /\b(tj-?pi|sefaz-?pi|pc-?pi|pm-?pi|piau[ií]|teresina|-pi)\b/i },
  { uf: 'SE', region: 'Nordeste', regex: /\b(tj-?se|sefaz-?se|pc-?se|pm-?se|sergipe|aracaju|-se)\b/i },
  { uf: 'PA', region: 'Norte', regex: /\b(tj-?pa|sefaz-?pa|pc-?pa|pm-?pa|banpar[aá]|par[aá]|bel[eé]m|-pa)\b/i },
  { uf: 'AM', region: 'Norte', regex: /\b(tj-?am|sefaz-?am|pc-?am|pm-?am|amazonas|manaus|-am)\b/i },
  { uf: 'RO', region: 'Norte', regex: /\b(tj-?ro|sefaz-?ro|pc-?ro|pm-?ro|rond[oô]nia|porto velho|-ro)\b/i },
  { uf: 'AC', region: 'Norte', regex: /\b(tj-?ac|sefaz-?ac|pc-?ac|pm-?ac|acre|rio branco|-ac)\b/i },
  { uf: 'TO', region: 'Norte', regex: /\b(tj-?to|sefaz-?to|pc-?to|pm-?to|tocantins|palmas|-to)\b/i },
  { uf: 'RR', region: 'Norte', regex: /\b(tj-?rr|sefaz-?rr|pc-?rr|pm-?rr|roraima|boa vista|-rr)\b/i },
  { uf: 'AP', region: 'Norte', regex: /\b(tj-?ap|sefaz-?ap|pc-?ap|pm-?ap|amap[aá]|macap[aá]|-ap)\b/i },
];

export function inferUfAndRegionFromText(text: string): {
  stateCode?: string;
  region: BrazilRegion;
  scope: 'Nacional' | 'Estadual';
} {
  const hay = text || '';
  for (const entry of STATE_KEYWORDS) {
    if (entry.regex.test(hay)) {
      return { stateCode: entry.uf, region: entry.region, scope: 'Estadual' };
    }
  }
  return { region: 'Nacional', scope: 'Nacional' };
}
