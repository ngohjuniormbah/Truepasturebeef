import { NextResponse } from 'next/server';
import { SEED_PRODUCTS } from '../../../data/seedProducts';
import { loadCatalog } from '../../../lib/catalog-data';
import { getSupabaseAdmin } from '../../../lib/supabase-server';

export async function GET() {
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json(SEED_PRODUCTS, { headers: { 'Cache-Control': 'no-store' } });

  try {
    const products = await loadCatalog(supabase);
    return NextResponse.json(products, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'The product catalog could not be loaded.' }, { status: 503 });
  }
}
