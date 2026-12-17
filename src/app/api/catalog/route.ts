import { NextResponse } from 'next/server';
import { SEED_PRODUCTS } from '../../../data/seedProducts';
import { productFromRow } from '../../../lib/catalog-data';
import { getSupabasePublic } from '../../../lib/supabase-server';

export const revalidate = 300;

const publicCache = { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' };

export async function GET() {
  const publicClient = getSupabasePublic();
  if (!publicClient) return NextResponse.json(SEED_PRODUCTS, { headers: publicCache });

  try {
    const { data, error } = await publicClient.from('products').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    const products = (data ?? []).map((row) => productFromRow(row as Record<string, unknown>));
    return NextResponse.json(products.length ? products : SEED_PRODUCTS, { headers: publicCache });
  } catch {
    return NextResponse.json({ error: 'The product catalog could not be loaded.' }, { status: 503 });
  }
}
