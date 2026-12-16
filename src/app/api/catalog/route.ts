import { NextResponse } from 'next/server';
import { SEED_PRODUCTS } from '../../../data/seedProducts';
import { loadCatalog, productFromRow } from '../../../lib/catalog-data';
import { getSupabaseAdmin, getSupabasePublic } from '../../../lib/supabase-server';

export async function GET() {
  const publicClient = getSupabasePublic();
  const adminClient = getSupabaseAdmin();
  if (!publicClient) return NextResponse.json(SEED_PRODUCTS, { headers: { 'Cache-Control': 'no-store' } });

  try {
    if (adminClient) await loadCatalog(adminClient);
    const { data, error } = await publicClient.from('products').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    const products = (data ?? []).map((row) => productFromRow(row as Record<string, unknown>));
    return NextResponse.json(products, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'The product catalog could not be loaded.' }, { status: 503 });
  }
}
