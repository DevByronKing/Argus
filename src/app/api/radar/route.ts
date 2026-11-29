import { NextResponse } from 'next/server';
import { getSupabaseServiceRole, isSupabaseConfigured } from '@/lib/supabase';
import { CONCURSOS_RADAR_DATA } from '@/lib/concursosData';
import {
  mapConcursoNewsRowToRadarItem,
  type ConcursoNewsRow,
} from '@/lib/liveCatalog';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status')?.trim().toLowerCase() || '';
  const category = searchParams.get('category')?.trim().toLowerCase() || '';
  const region = searchParams.get('region')?.trim() || '';
  const q = searchParams.get('q')?.trim().toLowerCase() || '';

  let items = CONCURSOS_RADAR_DATA;
  let source: 'supabase' | 'fallback' = 'fallback';
  let updatedAt = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseServiceRole();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('concursos_news')
          .select('*')
          .eq('is_active', true)
          .order('published_at', { ascending: false })
          .limit(120);

        if (!error && Array.isArray(data) && data.length > 0) {
          items = (data as ConcursoNewsRow[]).map(mapConcursoNewsRowToRadarItem);
          source = 'supabase';
          const latest = (data[0] as any)?.updated_at || (data[0] as any)?.published_at;
          if (latest) updatedAt = String(latest);
        }
      } catch (err) {
        console.warn('[Radar API] Fallback para catálogo local:', err);
      }
    }
  }

  const filtered = items.filter((item) => {
    if (status && status !== 'todos' && item.status !== status) return false;
    if (category && category !== 'todas' && item.category !== category) return false;
    if (region && region !== 'todos' && item.region !== region) return false;
    if (q) {
      const hay = `${item.title} ${item.institution} ${item.banca} ${item.role} ${item.location}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({
    success: true,
    source,
    count: filtered.length,
    updatedAt,
    items: filtered,
  });
}
