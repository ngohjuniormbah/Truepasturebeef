import { NextResponse } from 'next/server';
import { SEED_REVIEWS } from '../../../data/seedReviews';
import { getSupabasePublic } from '../../../lib/supabase-server';
import type { Review } from '../../../types/store';

export const revalidate = 300;

const publicCache = { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' };

function mapReview(row: Record<string, unknown>): Review {
  return { id: String(row.id), author: String(row.author), rating: Number(row.rating), quote: String(row.quote), status: row.status as Review['status'] };
}

export async function GET() {
  const publicClient = getSupabasePublic();
  if (!publicClient) return NextResponse.json(SEED_REVIEWS, { headers: publicCache });

  try {
    const { data, error } = await publicClient.from('reviews').select('*').eq('status', 'published').order('created_at', { ascending: false });
    if (error) throw error;
    const reviews = (data ?? []).map((row) => mapReview(row as Record<string, unknown>));
    return NextResponse.json(reviews.length ? reviews : SEED_REVIEWS, { headers: publicCache });
  } catch {
    return NextResponse.json({ error: 'Reviews could not be loaded.' }, { status: 503 });
  }
}
