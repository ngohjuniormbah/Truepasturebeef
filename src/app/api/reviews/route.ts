import { NextResponse } from 'next/server';
import { SEED_REVIEWS } from '../../../data/seedReviews';
import { getSupabaseAdmin, getSupabasePublic } from '../../../lib/supabase-server';
import type { Review } from '../../../types/store';

function mapReview(row: Record<string, unknown>): Review {
  return { id: String(row.id), author: String(row.author), rating: Number(row.rating), quote: String(row.quote), status: row.status as Review['status'] };
}

export async function GET() {
  const publicClient = getSupabasePublic();
  const adminClient = getSupabaseAdmin();
  if (!publicClient) return NextResponse.json(SEED_REVIEWS, { headers: { 'Cache-Control': 'no-store' } });

  try {
    if (adminClient) {
      const { data: existing, error: existingError } = await adminClient.from('reviews').select('id').limit(1);
      if (existingError) throw existingError;
      const { data: marker, error: markerError } = await adminClient.from('store_settings').select('key').eq('key', 'reviews_seeded').maybeSingle();
      if (markerError) throw markerError;
      if (!marker) {
        if (!existing?.length) {
          const { error: seedError } = await adminClient.from('reviews').upsert(SEED_REVIEWS.map((review) => ({ ...review, status: 'published' })), { onConflict: 'id' });
          if (seedError) throw seedError;
        }
        const { error: markerWriteError } = await adminClient.from('store_settings').upsert({ key: 'reviews_seeded', value: 'true' }, { onConflict: 'key' });
        if (markerWriteError) throw markerWriteError;
      }
    }

    const { data, error } = await publicClient.from('reviews').select('*').eq('status', 'published').order('created_at', { ascending: false });
    if (error) throw error;
    return NextResponse.json((data ?? []).map((row) => mapReview(row as Record<string, unknown>)), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Reviews could not be loaded.' }, { status: 503 });
  }
}
