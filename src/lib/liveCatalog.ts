import type {
  BrazilRegion,
  ConcursoCategory,
  ConcursoRadarItem,
  ConcursoStatus,
  ExamNotice,
  ExamSubject,
} from './types';
import { inferUfAndRegionFromText } from './brazilStatesGeo';

export interface GlobalExamNoticeRow {
  id: string;
  slug: string;
  title: string;
  institution: string;
  banca: string;
  role: string;
  career?: string | null;
  salary?: string | null;
  vacancies?: number | null;
  exam_date?: string | null;
  days_remaining?: number | null;
  status?: string | null;
  pdf_file_name?: string | null;
  official_notice_url?: string | null;
  subjects?: ExamSubject[] | null;
  is_active?: boolean;
  source?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ConcursoNewsRow {
  id: string;
  title: string;
  institution: string;
  banca?: string | null;
  role?: string | null;
  salary?: string | null;
  vacancies?: string | null;
  education_level?: string | null;
  status?: string | null;
  category?: string | null;
  registration_period?: string | null;
  exam_date?: string | null;
  official_notice_url?: string | null;
  source_url?: string | null;
  source_name?: string | null;
  location?: string | null;
  scope?: string | null;
  region?: string | null;
  state_code?: string | null;
  matched_edital_id?: string | null;
  key_highlights?: string[] | null;
  published_at?: string | null;
  is_active?: boolean;
}

export function mapGlobalNoticeRowToExamNotice(
  row: GlobalExamNoticeRow
): ExamNotice {
  const examDate = row.exam_date || new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0];
  const computedDays = row.exam_date
    ? Math.max(0, Math.ceil((new Date(row.exam_date).getTime() - Date.now()) / 86400000))
    : row.days_remaining ?? 60;

  return {
    id: row.id,
    title: row.title,
    institution: row.institution,
    banca: row.banca,
    role: row.role,
    salary: row.salary || 'A definir',
    vacancies: Number(row.vacancies) || 0,
    examDate,
    daysRemaining: computedDays,
    status: (row.status as ConcursoStatus) || 'previsto',
    pdfFileName: row.pdf_file_name || undefined,
    uploadedAt: (row.updated_at || row.created_at || new Date().toISOString()).split('T')[0],
    subjects: Array.isArray(row.subjects) ? row.subjects : [],
  };
}

export function mapConcursoNewsRowToRadarItem(
  row: ConcursoNewsRow
): ConcursoRadarItem {
  const combinedText = `${row.title || ''} ${row.institution || ''} ${row.location || ''}`;
  const inferredGeo = inferUfAndRegionFromText(combinedText);
  const inferredCat = detectCategoryFromText(combinedText);
  const inferredStatus = detectStatusFromText(combinedText);

  const validStatuses: ConcursoStatus[] = ['publicado', 'confirmado', 'previsto', 'rumor'];
  const status: ConcursoStatus =
    row.status && row.status !== 'previsto' && validStatuses.includes(row.status as ConcursoStatus)
      ? (row.status as ConcursoStatus)
      : inferredStatus;

  const validCategories: ConcursoCategory[] = [
    'juridica',
    'policial',
    'fiscal',
    'tribunais',
    'administrativa',
    'oab',
    'enem',
  ];
  const category: ConcursoCategory =
    row.category && row.category !== 'administrativa' && validCategories.includes(row.category as ConcursoCategory)
      ? (row.category as ConcursoCategory)
      : inferredCat;

  const validRegions: BrazilRegion[] = ['Nacional', 'Sudeste', 'Sul', 'Centro-Oeste', 'Nordeste', 'Norte'];
  const region: BrazilRegion =
    row.region && row.region !== 'Nacional' && validRegions.includes(row.region as BrazilRegion)
      ? (row.region as BrazilRegion)
      : inferredGeo.region;

  const validScopes = ['Nacional', 'Estadual', 'Municipal'] as const;
  const scope =
    row.scope && row.scope !== 'Nacional' && validScopes.includes(row.scope as any)
      ? (row.scope as 'Nacional' | 'Estadual' | 'Municipal')
      : inferredGeo.scope;

  const resolvedStateCode = row.state_code || inferredGeo.stateCode;
  const resolvedLocation =
    row.location && row.location !== 'Nacional'
      ? row.location
      : resolvedStateCode
      ? `${resolvedStateCode} (${region})`
      : 'Nacional';

  const validLevels = ['Superior', 'Médio', 'Pós/Específico'] as const;
  const educationLevel = validLevels.includes(row.education_level as any)
    ? (row.education_level as 'Superior' | 'Médio' | 'Pós/Específico')
    : 'Superior';

  return {
    id: row.id,
    title: row.title,
    institution: row.institution,
    banca: row.banca || 'A definir',
    role: row.role || 'Diversos',
    salary: row.salary || 'A definir',
    vacancies: row.vacancies || 'A definir',
    educationLevel,
    status,
    category,
    registrationPeriod: row.registration_period || undefined,
    examDate: row.exam_date || undefined,
    officialNoticeUrl: row.official_notice_url || row.source_url || undefined,
    keyHighlights: Array.isArray(row.key_highlights) && row.key_highlights.length > 0
      ? row.key_highlights
      : ['Monitorado automaticamente pelo Radar Argus'],
    matchedEditalId: row.matched_edital_id || undefined,
    location: resolvedLocation,
    scope,
    region,
    stateCode: resolvedStateCode,
  };
}

export interface ParsedRssItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  sourceName: string;
}

function stripCdataAndHtml(raw: string): string {
  return (raw || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractXmlTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return match ? stripCdataAndHtml(match[1]) : '';
}

export function parseRssFeedItems(xml: string, sourceName: string): ParsedRssItem[] {
  if (!xml || typeof xml !== 'string') return [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  const items: ParsedRssItem[] = [];

  for (const block of itemMatches) {
    const title = extractXmlTag(block, 'title');
    const link = extractXmlTag(block, 'link');
    const description = extractXmlTag(block, 'description');
    const pubDate = extractXmlTag(block, 'pubDate');
    if (title && link) {
      items.push({ title, link, description, pubDate, sourceName });
    }
  }
  return items;
}

export function detectBancaFromText(text: string): string {
  const lower = (text || '').toLowerCase();
  if (lower.includes('cebraspe') || lower.includes('cespe')) return 'Cebraspe';
  if (lower.includes('fgv')) return 'FGV';
  if (lower.includes('fcc') || lower.includes('carlos chagas')) return 'FCC';
  if (lower.includes('vunesp')) return 'Vunesp';
  if (lower.includes('cesgranrio')) return 'Cesgranrio';
  if (lower.includes('ibfc')) return 'IBFC';
  if (lower.includes('quadrix')) return 'Quadrix';
  return 'A definir';
}

export function detectStatusFromText(text: string): ConcursoStatus {
  const lower = (text || '').toLowerCase();
  if (
    lower.includes('edital publicado') ||
    lower.includes('inscrições abertas') ||
    lower.includes('abre inscrições') ||
    lower.includes('edital lançado') ||
    lower.includes('saiu o edital')
  ) {
    return 'publicado';
  }
  if (
    lower.includes('banca definida') ||
    lower.includes('banca contratada') ||
    lower.includes('autorizado') ||
    lower.includes('edital iminente')
  ) {
    return 'confirmado';
  }
  if (lower.includes('rumor') || lower.includes('estudo') || lower.includes('solicita')) {
    return 'rumor';
  }
  return 'previsto';
}

export function detectCategoryFromText(text: string): ConcursoCategory {
  const lower = (text || '').toLowerCase();
  if (
    lower.includes('trt') ||
    lower.includes('trf') ||
    lower.includes('tse') ||
    lower.includes('tre ') ||
    lower.includes('tj-') ||
    lower.includes('tj ') ||
    lower.includes('stj') ||
    lower.includes('tribunal')
  ) {
    return 'tribunais';
  }
  if (
    lower.includes('polícia') ||
    lower.includes('policia') ||
    lower.includes('prf') ||
    lower.includes('delegado') ||
    lower.includes('guarda') ||
    lower.includes('penal')
  ) {
    return 'policial';
  }
  if (
    lower.includes('sefaz') ||
    lower.includes('receita federal') ||
    lower.includes('auditor fiscal') ||
    lower.includes('iss') ||
    lower.includes('tribut')
  ) {
    return 'fiscal';
  }
  if (
    lower.includes('magistratura') ||
    lower.includes('juiz') ||
    lower.includes('ministério público') ||
    lower.includes('defensoria') ||
    lower.includes('procurador')
  ) {
    return 'juridica';
  }
  return 'administrativa';
}

export function createStableRssId(urlOrTitle: string): string {
  let hash = 2166136261;
  for (let i = 0; i < urlOrTitle.length; i++) {
    hash ^= urlOrTitle.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `rss-${(hash >>> 0).toString(36)}`;
}
