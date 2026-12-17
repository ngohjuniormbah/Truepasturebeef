import { NextResponse } from 'next/server';
import { storefrontCatalog } from '../../../lib/catalog-data';

export const revalidate = 300;

export async function GET() {
  return NextResponse.json(await storefrontCatalog(), {
    headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=300' },
  });
}
