import { NextResponse } from 'next/server';
import { assertServerAdmin } from '@/lib/adminAuth';
import {
  createStableRssId,
  detectBancaFromText,
  detectCategoryFromText,
  detectStatusFromText,
  parseRssFeedItems,
  type ParsedRssItem,
} from '@/lib/liveCatalog';
import { getSupabaseServiceRole, isSupabaseServiceRoleConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const FEED_SOURCES = [
  {
    name: 'Google News Concursos',
    url: 'https://news.google.com/rss/search?q=%22concurso+p%C3%BAblico%22+OR+%22edital+publicado%22+banca&hl=pt-BR&gl=BR&ceid=BR:pt-419',
  },
  {
    name: 'PCI Concursos RSS',
    url: 'https://www.pciconcursos.com.br/rss/',
  },
];

async function isAuthorizedCronOrAdmin(request: Request): Promise<boolean> {
  const configuredCronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get('authorization');
  if (
    configuredCronSecret &&
    authHeader === `Bearer ${configuredCronSecret}`
  ) {
    return true;
  }

  const adminCheck = await assertServerAdmin(request, '/api/cron/sync-concursos');
  return adminCheck.authorized;
}

export async function GET(request: Request) {
  const authorized = await isAuthorizedCronOrAdmin(request);
  if (!authorized) {
    return NextResponse.json(
      { success: false, error: 'Autorização CRON_SECRET ou Admin necessária.' },
      { status: 401 }
    );
  }

  if (!isSupabaseServiceRoleConfigured()) {
    return NextResponse.json(
      { success: false, error: 'SUPABASE_SERVICE_ROLE_KEY não configurada.' },
      { status: 503 }
    );
  }

  const supabase = getSupabaseServiceRole();
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Supabase indisponível.' }, { status: 503 });
  }

  const collected: ParsedRssItem[] = [];
  const sourceReports: Array<{ source: string; fetched: number; error?: string }> = [];

  for (const feed of FEED_SOURCES) {
    try {
      const res = await fetch(feed.url, {
        headers: { 'User-Agent': 'Argus-Radar-Bot/1.0' },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        sourceReports.push({ source: feed.name, fetched: 0, error: `HTTP ${res.status}` });
        continue;
      }
      const xml = await res.text();
      const parsed = parseRssFeedItems(xml, feed.name).slice(0, 12);
      collected.push(...parsed);
      sourceReports.push({ source: feed.name, fetched: parsed.length });
    } catch (err: any) {
      sourceReports.push({ source: feed.name, fetched: 0, error: err?.message || 'Timeout/erro' });
    }
  }

  const uniqueById = new Map<string, any>();
  const now = new Date().toISOString();

  for (const item of collected.slice(0, 20)) {
    const id = createStableRssId(item.link || item.title);
    const combinedText = `${item.title} ${item.description}`;
    const publishedDate = item.pubDate ? new Date(item.pubDate) : new Date();
    const publishedAtIso = Number.isNaN(publishedDate.getTime()) ? now : publishedDate.toISOString();

    uniqueById.set(id, {
      id,
      title: item.title.slice(0, 180),
      institution: item.sourceName,
      banca: detectBancaFromText(combinedText),
      role: 'Vários cargos',
      salary: 'Consultar edital',
      vacancies: 'Consultar edital',
      education_level: 'Superior',
      status: detectStatusFromText(combinedText),
      category: detectCategoryFromText(combinedText),
      official_notice_url: item.link,
      source_url: item.link,
      source_name: item.sourceName,
      location: 'Brasil',
      scope: 'Nacional',
      region: 'Nacional',
      key_highlights: [
        item.description ? item.description.slice(0, 180) : item.title,
        `Fonte automática: ${item.sourceName}`,
      ],
      published_at: publishedAtIso,
      is_active: true,
      updated_at: now,
    });
  }

  const candidates = Array.from(uniqueById.values());
  if (candidates.length === 0) {
    return NextResponse.json({
      success: true,
      syncedCount: 0,
      sourceReports,
      message: 'Nenhum item RSS novo encontrado nesta janela.',
    });
  }

  // Preserva registros curados manualmente ('Argus Curadoria') se houver colisão improvável de ID
  const { data: existingCurated } = await supabase
    .from('concursos_news')
    .select('id, source_name')
    .in(
      'id',
      candidates.map((c) => c.id)
    );

  const curatedIds = new Set(
    (existingCurated || [])
      .filter((r: any) => r.source_name === 'Argus Curadoria')
      .map((r: any) => r.id)
  );

  const toUpsert = candidates.filter((c) => !curatedIds.has(c.id));
  if (toUpsert.length > 0) {
    const { error } = await supabase
      .from('concursos_news')
      .upsert(toUpsert, { onConflict: 'id' });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message, sourceReports },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({
    success: true,
    syncedCount: toUpsert.length,
    sourceReports,
    syncedAt: now,
  });
}
