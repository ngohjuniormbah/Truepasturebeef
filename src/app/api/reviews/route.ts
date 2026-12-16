import { NextResponse } from 'next/server';
import { SEED_REVIEWS } from '../../../data/seedReviews';
import { getSupabaseAdmin } from '../../../lib/supabase-server';
import type { Review } from '../../../types/store';

function mapReview(row: Record<string, unknown>): Review {
  return {
    id: String(row.id),
    author: String(row.author),
    rating: Number(row.rating),
    quote: String(row.quote),
    status: row.status as Review['status'],
  };
}

export async function GET() {
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json(SEED_REVIEWS, { headers: { 'Cache-Control': 'no-store' } });

  try {
    let { data, error } = await supabase.from('reviews').select('*').eq('status', 'published').order('created_at', { ascending: false });
    if (error) throw error;
    const { data: seedMarker, error: markerError } = await supabase
      .from('store_settings')
      .select('key')
      .eq('key', 'reviews_seeded')
      .maybeSingle();
    if (markerError) throw markerError;
    if (!seedMarker) {
      const { data: allRows, error: allError } = await supabase.from('reviews').select('id');
      if (allError) throw allError;
      if (!allRows?.length) {
        const { error: seedError } = await supabase.from('reviews').upsert(
          SEED_REVIEWS.map((review) => ({ ...review, status: 'published' })),
          { onConflict: 'id' }
        );
        if (seedError) throw seedError;
        ({ data, error } = await supabase.from('reviews').select('*').eq('status', 'published').order('created_at', { ascending: false }));
        if (error) throw error;
      }
      const { error: markerWriteError } = await supabase
        .from('store_settings')
        .upsert({ key: 'reviews_seeded', value: 'true' }, { onConflict: 'key' });
      if (markerWriteError) throw markerWriteError;
    }
    return NextResponse.json((data ?? []).map((row) => mapReview(row as Record<string, unknown>)), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return NextResponse.json({ error: 'Reviews could not be loaded.' }, { status: 503 });
  }
}
